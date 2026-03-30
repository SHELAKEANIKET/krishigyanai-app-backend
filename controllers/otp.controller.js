import { Otp } from "../models/otp.model.js";
import { User } from "../models/user.model.js";
import { generateOtp, hashOtp, compareOtp } from "../utils/otp.js";
import { sendSms } from "../utils/sendSms.js";
import jwt from "jsonwebtoken";

const TEST_ACCOUNT = {
  mobile: "9000000001",
  otp: "123456",
};

const isTestAccount = (mobile) => mobile === TEST_ACCOUNT.mobile;

// send the otp
const sendOtp = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({
        success: false,
        message: "Mobile number is required",
      });
    }

    // Handle Test Account
    if (isTestAccount(mobile)) {
      const otpHash = hashOtp(TEST_ACCOUNT.otp);

      await Otp.deleteMany({ mobile });
      await Otp.create({
        mobile,
        otpHash,
        attempts: 0,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });

      return res.json({ success: true, message: "OTP sent (test mode)" });
    }

    // Real Users
    const otp = generateOtp();
    const otpHash = hashOtp(otp);

    await Otp.deleteMany({ mobile });
    await Otp.create({
      mobile,
      otpHash,
      attempts: 0,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    await sendSms({
      mobileNos: mobile,
      message: `Dear user Your One-Time Password (OTP) for KrishiGyan AI (Powered by Luminoid Technologies Private Limited) is ${otp}. This OTP is valid for 10 minutes. Please do not share it with anyone.`,
      templateId: process.env.SMS_TEMPLATE_ID,
    });

    return res.json({ success: true, message: "OTP sent" });

  } catch (error) {
    console.error("sendOtp error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// verify the otp
const verifyOtp = async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({
        success: false,
        message: "Mobile and OTP are required",
      });
    }

    const record = await Otp.findOne({ mobile });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "OTP expired or not found",
      });
    }

    // Max attempts check
    if (record.attempts >= 5) {
      await Otp.deleteOne({ mobile });
      return res.status(403).json({
        success: false,
        message: "Too many failed attempts. Please request a new OTP",
      });
    }

    // Expiry check
    if (record.expiresAt < new Date()) {
      await Otp.deleteOne({ mobile });
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new one",
      });
    }

    // Validate OTP
    const isValid = compareOtp(otp, record.otpHash);

    if (!isValid) {
      record.attempts += 1;
      await record.save();

      return res.status(400).json({
        success: false,
        message: `Invalid OTP. ${5 - record.attempts} attempt(s) remaining`,
      });
    }

    // OTP verified → cleanup
    await Otp.deleteOne({ mobile });

    // Fetch or create new user
    let user = await User.findOne({ phone: mobile });

    if (!user) {
      user = await User.create({ phone: mobile });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      message: "OTP verified successfully",
      data: user,
      token,
    });

  } catch (error) {
    console.error("verifyOtp error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export { sendOtp, verifyOtp };