import express from "express";

import {
  addProduct,
  deleteProductById,
  getAllProducts,
  getProductById,
  getProducts,
  getProductsByCategory,
  updateProduct,
} from "../controllers/product.controller.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

router.post("/addProduct", upload.array("images[]"), addProduct);
router.put("/updateProduct/:id", upload.array("images[]"), updateProduct);
router.get("/getProducts", getProducts);
router.get("/getAllProducts", getAllProducts);
router.get("/getProductsByCategory/:category", getProductsByCategory);
router.get("/getProductById/:id", getProductById);
router.post("/deleteProductById", deleteProductById);

export default router;
