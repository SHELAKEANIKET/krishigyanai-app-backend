import express from "express";
import {
  addAdminUser,
  adminLogin,
  deleteAdminUser,
  getAdminById,
  getAdminLoginLogs,
  getAllAdminUsers,
  getAllUsers,
  getUserById,
  googleLogin,
  registerUser,
  signInUser,
  updateAdminUser,
  updateProfile,
  updateUserLanguage,
  verifyOtp,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// admin user
router.post("/addAdminUser", addAdminUser);
router.post("/adminLogin", adminLogin);
router.get("/getAdminLoginLogs/:adminId", getAdminLoginLogs);
router.get("/getAllAdminUsers", getAllAdminUsers);
router.get("/getAdminById/:id", getAdminById);
router.post("/updateAdminUser", updateAdminUser);
router.post("/deleteAdminUser", deleteAdminUser);

// user
// router.post("/addUser", addUser);
// router.put(
//   "/updateUserProfile/:id",
//   upload.single("profileImage"),
//   updateUserProfile
// );
router.get("/getUserById/:userId", getUserById);
router.get("/getAllUsers", getAllUsers);
router.post("/verifyOtp", verifyOtp);
router.post("/googleLogin", googleLogin);
router.post("/updateUserLanguage", updateUserLanguage);

router.post("/register", registerUser);
router.post("/signin", signInUser);
router.put(
  "/update-profile/:userId",
  protect,
  upload.single("profileImage"),
  updateProfile
);

export default router;
