import express from "express";

import {
  addProduct,
  deleteProductById,
  getAllProducts,
  getProductById,
  getProducts,
  updateProduct,
} from "../controllers/product.controller.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

router.post(
  "/addProduct",
  upload.fields([
    { name: "images[]", maxCount: 10 },
    { name: "videos[]", maxCount: 5 },
  ]),
  addProduct
);
router.put(
  "/updateProduct/:id",
  upload.fields([
    { name: "images[]", maxCount: 10 },
    { name: "videos[]", maxCount: 5 },
  ]),
  updateProduct
);
router.get("/getProducts", getProducts);
router.get("/getAllProducts", getAllProducts);
router.get("/getProductById/:id", getProductById);
router.post("/deleteProductById", deleteProductById);

export default router;
