import mongoose from "mongoose";

// user
const userSchema = new mongoose.Schema(
  {
    name: { type: String },
    phone: { type: String },
    email: { type: String },
    country: { type: String },
    state: { type: String },
    district: { type: String },
    otp: { type: String },
    logintype: {
      type: String,
      enum: ["otp_login", "google_login"],
      default: "otp_login",
    },
    profile_image: { type: String },
    language: {
      type: String,
      enum: ["en", "hi", "mr", "ta", "te", "ur"],
      default: "en",
    }, // ✅ new field
    created_at: { type: Date, default: Date.now },
  },
  { collection: "users" }
);

export const User = mongoose.model("User", userSchema);

// admin user
const adminUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: "admin" },
    created_at: { type: Date, default: Date.now },
  },
  { collection: "adminusers" }
);

export const AdminUser = mongoose.model("AdminUser", adminUserSchema);

// admin login logs
const AdminLoginLogSchema = new mongoose.Schema({
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AdminUser",
    required: true,
  },
  ipAddress: { type: String, required: true },
  loginTime: { type: Date, default: Date.now },
  success: { type: Boolean, default: true }, // true if login successful, false if failed
});

export const AdminLoginLog = mongoose.model("AdminLoginLog", AdminLoginLogSchema);
