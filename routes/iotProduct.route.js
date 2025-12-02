import express from "express";
import {
  addIotProduct,
  deleteIotProduct,
  getAllIotProducts,
  getIotProductById,
  updateIotProduct,
} from "../controllers/iotProduct.controller.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

router.post("/addIotProduct", upload.single("iotProductImage"), addIotProduct);
router.get("/getAllIotProducts", getAllIotProducts);
router.put(
  "/updateIotProduct/:id",
  upload.single("iotProductImage"),
  updateIotProduct
);
router.post("/deleteIotProduct", deleteIotProduct);
router.get("/getIotProductById/:id", getIotProductById);

export default router;
