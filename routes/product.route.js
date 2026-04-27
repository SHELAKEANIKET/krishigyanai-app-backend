import express from "express";

import {
  addProduct,
  deleteProductById,
  getAllProducts,
  getProductById,
  getProducts,
  updateProduct,
  reuploadMedia,
} from "../controllers/product.controller.js";
import { upload } from "../middlewares/multer.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

router.post(
  "/addProduct",
  protect,
  upload.fields([
    { name: "productImages", maxCount: 10 },
    { name: "productVideos", maxCount: 5 },
  ]),
  addProduct
);
router.put(
  "/updateProduct/:id",
  protect,
  upload.fields([
    { name: "productImages", maxCount: 10 },
    { name: "productVideos", maxCount: 5 },
  ]),
  updateProduct
);
router.get("/getProducts", getProducts);
router.get("/getAllProducts", getAllProducts);
router.get("/getProductById/:id", getProductById);
router.put(
  "/reuploadMedia/:id",
  protect,
  upload.fields([
    { name: "productImages", maxCount: 10 },
    { name: "productVideos", maxCount: 5 },
  ]),
  reuploadMedia
);
router.post("/deleteProductById", deleteProductById);

export default router;
