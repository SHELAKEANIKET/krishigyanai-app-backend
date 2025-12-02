import express from "express";
import {
  addUserCrop,
  adminaddCrop,
  deleteCropById,
  deleteUserCropById,
  getAllCrops,
  getCropsByState,
  getCropStages,
  getUserCropsByUserId,
  getUserCurrentCrops,
  updateCropById,
  updateUserCropById,
} from "../controllers/crop.controller.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

router.post("/adminaddCrop", upload.single("cropImage"), adminaddCrop);
router.get("/getAllCrops", getAllCrops);
router.put("/updateCropById/:id", upload.single("cropImage"), updateCropById);
router.delete("/deleteCropById/:id", deleteCropById);
router.post("/addUserCrop", addUserCrop);
router.get("/getUserCropsByUserId/:userId", getUserCropsByUserId);
router.put("/updateUserCropById/:id", updateUserCropById);
router.delete("/deleteUserCropById/:id", deleteUserCropById);
router.get("/getUserCurrentCrops/:userId", getUserCurrentCrops);
router.get("/getCropsByState", getCropsByState);
router.get("/getCropStages", getCropStages);

// router.get('/getIntroductionStage/:cropId', getIntroductionStage);

export default router;
