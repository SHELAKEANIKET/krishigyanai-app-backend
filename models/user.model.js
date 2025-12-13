import mongoose from "mongoose";

// user
// const userSchema = new mongoose.Schema(
//   {
//     name: { type: String },
//     phone: { type: String },
//     email: { type: String },
//     country: { type: String },
//     state: { type: String },
//     district: { type: String },
//     otp: { type: String },
//     logintype: {
//       type: String,
//       enum: ["otp_login", "google_login"],
//       default: "otp_login",
//     },
//     profile_image: { type: String },
//     language: {
//       type: String,
//       enum: ["en", "hi", "mr", "ta", "te", "ur"],
//       default: "en",
//     }, // ✅ new field
//     created_at: { type: Date, default: Date.now },
//   },
//   { collection: "users" }
// );

// export const User = mongoose.model("User", userSchema);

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

export const AdminLoginLog = mongoose.model(
  "AdminLoginLog",
  AdminLoginLogSchema
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
    },

    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: true,
    },

    age: {
      type: Number,
      required: true,
      min: 1,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    country: {
      type: String,
      default: null,
      trim: true,
    },

    state: {
      type: String,
      default: null,
      trim: true,
    },

    district: {
      type: String,
      default: null,
      trim: true,
    },

    profile_image: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
