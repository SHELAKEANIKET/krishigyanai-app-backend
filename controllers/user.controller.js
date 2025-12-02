import bcrypt from "bcrypt";
// const slugify = require("slugify");
// const multer = require("multer");
// const path = require("path");
// const { createMulterUpload } = require("../utils/multerConfig");
// const FormData = require("form-data");
// const axios = require("axios");
// const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

import { User, AdminUser, AdminLoginLog } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

// add user
const addUser = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res
        .status(400)
        .json({ success: false, message: "Phone is required" });
    }

    // Default OTP for now
    const otp = "000000";

    // Check if user exists
    let user = await User.findOne({ phone });

    if (user) {
      // User exists -> update OTP
      user.otp = otp;
      await user.save();

      return res.status(200).json({
        success: true,
        message: "OTP updated. Login successful",
        userId: user._id, // ✅ return userId
        user,
      });
    } else {
      // User does not exist -> create new
      const newUser = new User({
        phone,
        otp,
        logintype: "otp_login", // default
      });

      await newUser.save();

      return res.status(201).json({
        success: true,
        message: "User registered successfully",
        userId: newUser._id, // ✅ return userId
        user: newUser,
      });
    }
  } catch (err) {
    console.error("Add User Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// update user
const updateUserProfile = async (req, res) => {
  try {
    const userId = req.params.id;

    const { name, phone, country, state, district } = req.body;

    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }

    // Build an object with fields to update
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (country !== undefined) updateData.country = country;
    if (state !== undefined) updateData.state = state;
    if (district !== undefined) updateData.district = district;

    if (req.file) {
      const uploadedImage = await uploadOnCloudinary(req.file.path, "profiles");

      if (uploadedImage) {
        updateData.profile_image = uploadedImage.secure_url;
      }
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true } // return updated document
    );

    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "User profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    console.error("❌ Update User Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// get user by id
const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }

    // Find user by ID
    const user = await User.findById(userId);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    console.log("✅ Fetched user:", user);

    res.status(200).json({
      success: true,
      data: user, // all columns
    });
  } catch (err) {
    console.error("❌ Get User Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// get all user
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}); // fetch all users

    console.log("✅ Fetched all users:", users.length);

    res.status(200).json({
      success: true,
      count: users.length,
      data: users, // all columns for all users
    });
  } catch (err) {
    console.error("❌ Get All Users Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// verify otp
const verifyOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    console.log("Verify OTP req.body:", req.body);

    if (!userId || !otp) {
      return res
        .status(400)
        .json({ success: false, message: "userId and otp are required" });
    }

    // Find the user by _id
    const user = await User.findById(userId);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Compare OTP
    if (user.otp === otp) {
      // ✅ OTP matches
      return res.status(200).json({
        success: true,
        message: "OTP verified successfully",
        userId: user._id,
      });
    } else {
      // ❌ OTP mismatch
      return res.status(401).json({
        success: false,
        message: "Invalid OTP",
      });
    }
  } catch (err) {
    console.error("Verify OTP Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// add admin user
const addAdminUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if email already exists
    const existingAdmin = await AdminUser.findOne({ email });
    if (existingAdmin) {
      return res
        .status(400)
        .json({ success: false, message: "Email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const newAdmin = new AdminUser({
      name,
      email,
      password: hashedPassword,
      role: role || "admin",
    });

    await newAdmin.save();

    res.status(201).json({
      success: true,
      message: "Admin user added successfully",
      admin: newAdmin,
    });
  } catch (err) {
    console.error("Add Admin Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// get all admin users
const getAllAdminUsers = async (req, res) => {
  try {
    const admins = await AdminUser.find({}, { password: 0 }); // exclude password
    res.status(200).json({ success: true, admins });
  } catch (err) {
    console.error("Get Admins Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// get admin by id
const getAdminById = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = await AdminUser.findById(id, { password: 0 }); // exclude password
    if (!admin)
      return res
        .status(404)
        .json({ success: false, message: "Admin not found" });

    res.status(200).json({ success: true, admin });
  } catch (err) {
    console.error("Get Admin By ID Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// update admin user
const updateAdminUser = async (req, res) => {
  try {
    const { id, name, email, role, password } = req.body;

    const updateData = { name, email, role };

    // If password is provided, hash it
    if (password && password.trim() !== "") {
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
      updateData.password = hashedPassword;
    }

    const updatedAdmin = await AdminUser.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
      select: "-password",
    });
    if (!updatedAdmin)
      return res
        .status(404)
        .json({ success: false, message: "Admin not found" });

    res.status(200).json({
      success: true,
      message: "Admin updated successfully",
      admin: updatedAdmin,
    });
  } catch (err) {
    console.error("Update Admin Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// delete admin user
const deleteAdminUser = async (req, res) => {
  try {
    const { id } = req.body;

    const deletedAdmin = await AdminUser.findByIdAndDelete(id);
    if (!deletedAdmin)
      return res
        .status(404)
        .json({ success: false, message: "Admin not found" });

    res
      .status(200)
      .json({ success: true, message: "Admin deleted successfully" });
  } catch (err) {
    console.error("Delete Admin Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// admin login
const adminLogin = async (req, res) => {
  try {
    // Get IP address in IPv4
    let ipAddress =
      req.headers["x-forwarded-for"] || req.connection.remoteAddress || req.ip;
    if (ipAddress.includes(",")) ipAddress = ipAddress.split(",")[0].trim(); // in case of multiple IPs
    // Convert IPv6 localhost to IPv4
    if (ipAddress === "::1") ipAddress = "127.0.0.1";
    if (ipAddress.startsWith("::ffff:"))
      ipAddress = ipAddress.replace("::ffff:", "");

    // 1️⃣ Find admin by email
    const admin = await AdminUser.findOne({ email: req.body.email });
    if (!admin) {
      await AdminLoginLog.create({
        adminId: null,
        ipAddress,
        success: false,
      });
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    // 2️⃣ Compare password
    const isMatch = await bcrypt.compare(req.body.password, admin.password);
    if (!isMatch) {
      await AdminLoginLog.create({
        adminId: admin._id,
        ipAddress,
        success: false,
      });
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    // 3️⃣ Log successful login
    await AdminLoginLog.create({
      adminId: admin._id,
      ipAddress,
      success: true,
    });

    // 4️⃣ Return success
    res.status(200).json({
      success: true,
      message: "Login successful",
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    console.error("Admin Login Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// get admin login logs
const getAdminLoginLogs = async (req, res) => {
  try {
    const { adminId } = req.params;

    if (!adminId) {
      return res
        .status(400)
        .json({ success: false, message: "Admin ID is required" });
    }

    const logs = await AdminLoginLog.find({ adminId }).sort({ loginTime: -1 }); // most recent first

    res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (err) {
    console.error("Get Admin Login Logs Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// google login
const googleLogin = async (req, res) => {
  try {
    const { name, email, accessToken } = req.body;

    console.log("📩 Google Login Request:", req.body);

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    // ✅ Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
      console.log("✅ Existing user found:", user._id);
      return res.status(200).json({
        success: true,
        message: "User already exists",
        userId: user._id,
        user,
      });
    }

    // 🚀 Create new user if not exists
    const newUser = new User({
      name: name || "Unnamed User",
      email,
      logintype: "google_login",
    });

    await newUser.save();

    console.log("🎉 New Google user created:", newUser._id);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      userId: newUser._id,
      user: newUser,
    });
  } catch (err) {
    console.error("❌ Google Login Error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error during Google login",
      error: err.message,
    });
  }
};

const updateUserLanguage = async (req, res) => {
  try {
    const { userId, language } = req.body;
    if (!userId || !language) {
      return res.status(400).json({ success: false, message: "Missing data" });
    }
    const user = await User.findByIdAndUpdate(
      userId,
      { language },
      { new: true }
    );
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    return res.json({ success: true, message: "Language updated", user });
  } catch (e) {
    console.error("updateUserLanguage error:", e);
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: e.message });
  }
};

export {
  addUser,
  updateUserProfile,
  getUserById,
  getAllUsers,
  verifyOtp,
  addAdminUser,
  getAllAdminUsers,
  getAdminById,
  updateAdminUser,
  deleteAdminUser,
  adminLogin,
  getAdminLoginLogs,
  googleLogin,
  updateUserLanguage,
};
