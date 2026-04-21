import bcrypt from "bcrypt";
import { User, AdminUser, AdminLoginLog } from "../models/user.model.js";
import { uploadToS3 } from "../utils/s3Upload.js";
import { deleteFromS3 } from "../utils/s3Delete.js";
import jwt from "jsonwebtoken";

// add user
// const addUser = async (req, res) => {
//   try {
//     const { phone } = req.body;

//     if (!phone) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Phone is required" });
//     }

//     // Default OTP for now
//     const otp = "000000";

//     // Check if user exists
//     let user = await User.findOne({ phone });

//     if (user) {
//       // User exists -> update OTP
//       user.otp = otp;
//       await user.save();

//       return res.status(200).json({
//         success: true,
//         message: "OTP updated. Login successful",
//         userId: user._id, // ✅ return userId
//         user,
//       });
//     } else {
//       // User does not exist -> create new
//       const newUser = new User({
//         phone,
//         otp,
//         logintype: "otp_login", // default
//       });

//       await newUser.save();

//       return res.status(201).json({
//         success: true,
//         message: "User registered successfully",
//         userId: newUser._id, // ✅ return userId
//         user: newUser,
//       });
//     }
//   } catch (err) {
//     console.error("Add User Error:", err.message);
//     res.status(500).json({ success: false, error: err.message });
//   }
// };

// update user
// const updateUserProfile = async (req, res) => {
//   try {
//     const userId = req.params.id;

//     if (!userId) {
//       return res
//         .status(400)
//         .json({ success: false, message: "User ID required" });
//     }

//     const { name, phone, country, state, district } = req.body;

//     const updateData = {};
//     if (name) updateData.name = name;
//     if (phone) updateData.phone = phone;
//     if (country) updateData.country = country;
//     if (state) updateData.state = state;
//     if (district) updateData.district = district;

//     // ✅ IMAGE UPLOAD
//     if (req.file) {
//       const uploadedImage = await uploadOnCloudinary(req.file.path, "profiles");

//       if (!uploadedImage) {
//         return res.status(500).json({
//           success: false,
//           message: "Cloudinary upload failed",
//         });
//       }

//       updateData.profile_image = uploadedImage.secure_url;
//     }

//     const updatedUser = await User.findByIdAndUpdate(
//       userId,
//       { $set: updateData },
//       { new: true }
//     );

//     if (!updatedUser) {
//       return res
//         .status(404)
//         .json({ success: false, message: "User not found" });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "User profile updated successfully",
//       user: updatedUser,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: "Server Error",
//       error: error.message,
//     });
//   }
// };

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

// register user
const registerUser = async (req, res) => {
  try {
    const { fullName, email, phone, gender, age, password } = req.body;

    if (!fullName || !email || !phone || !gender || !age || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email,
      phone,
      gender,
      age,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// sign-in user
const signInUser = async (req, res) => {
  try {
    const { email, phone, password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    if (!email && !phone) {
      return res.status(400).json({
        success: false,
        message: "Email or phone is required",
      });
    }

    const user = await User.findOne({
      $or: [
        email ? { email } : null,
        phone ? { phone } : null,
      ].filter(Boolean),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// update user
const updateProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const updateData = {};

    if (req.body.fullName) updateData.fullName = req.body.fullName;
    if (req.body.phone) updateData.phone = req.body.phone;
    if (req.body.gender) updateData.gender = req.body.gender;
    if (req.body.age) updateData.age = req.body.age;
    if (req.body.email) updateData.email = req.body.email;

    // 📍 Address fields
    if (req.body.country) updateData.country = req.body.country;
    if (req.body.state) updateData.state = req.body.state;
    if (req.body.district) updateData.district = req.body.district;

    // Handle profile image - both Base64 and FormData
    if (req.body.profileImage && req.body.profileImage.startsWith("data:")) {
      try {
        console.log("Processing base64 profile image...");
        const base64Data = req.body.profileImage.split(",")[1];
        const mimeType = req.body.profileImage.split(";")[0].split(":")[1];
        const extension = mimeType.split("/")[1];

        const buffer = Buffer.from(base64Data, "base64");
        const fileName = `profile_${Date.now()}.${extension}`;

        console.log("📦 Image details:", {
          fileName,
          mimeType,
          size: buffer.length,
        });

        const mockFile = {
          buffer,
          originalname: fileName,
          mimetype: mimeType,
          size: buffer.length,
          fieldname: "profileImage",
        };

        const uploaded = await uploadToS3(mockFile, userId);
        console.log("✅ S3 upload successful:", uploaded);

        // Ensure URL is present
        if (!uploaded.url) {
          uploaded.url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploaded.key}`;
        }

        // Delete old profile image
        if (user.profileImage?.key) {
          console.log("🗑️ Deleting old profile image:", user.profileImage.key);
          await deleteFromS3(user.profileImage.key);
        }

        updateData.profileImage = uploaded;
      } catch (error) {
        console.error("❌ Base64 profile image processing error:", error);
        return res.status(400).json({
          success: false,
          message: "Invalid profile image format: " + error.message,
        });
      }
    }
    // Handle FormData profile image
    else if (req.files && req.files.profileImage?.length) {
      const uploaded = await uploadToS3(req.files.profileImage[0], userId);

      // Ensure URL is present
      if (!uploaded.url) {
        uploaded.url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploaded.key}`;
      }

      if (user.profileImage?.key) {
        await deleteFromS3(user.profileImage.key);
      }

      updateData.profileImage = uploaded;
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export {
  getUserById,
  getAllUsers,
  addAdminUser,
  getAllAdminUsers,
  getAdminById,
  updateAdminUser,
  deleteAdminUser,
  adminLogin,
  getAdminLoginLogs,
  googleLogin,
  updateUserLanguage,
  registerUser,
  updateProfile,
  signInUser
};
