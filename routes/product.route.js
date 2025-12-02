import express from "express";

import {
  addProduct,
  addProductType,
  deleteProductById,
  deleteProductType,
  getAllProducts,
  getProductById,
  getProducts,
  getProductsByCategory,
  getProductTypes,
  updateProduct,
  updateProductType,
} from "../controllers/product.controller.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

router.post("/addProduct", upload.array("images[]"), addProduct);
router.put("/updateProduct/:id", updateProduct);
router.get("/getProducts", getProducts);
router.get("/getAllProducts", getAllProducts);
router.get("/getProductsByCategory/:category", getProductsByCategory);
router.get("/getProductById/:id", getProductById);
router.post("/deleteProductById", deleteProductById);

// router.get('/adminBulkAddCrops', adminBulkAddCrops);  // error

// product type
router.post("/addProductType", addProductType);
router.get("/getProductTypes", getProductTypes);
router.post("/updateProductType", updateProductType);
router.post("/deleteProductType", deleteProductType);

export default router;
