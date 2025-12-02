import express from "express";

import {
  addCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "../controllers/category.controller.js";

import { upload } from "../middlewares/multer.js";

const router = express.Router();

// product category
router.post("/addCategory", upload.single("categoryImage"), addCategory);
router.get("/getCategories", getCategories);
router.put("/updateCategory/:id", upload.single("categoryImage"), updateCategory);
router.post("/deleteCategory", deleteCategory);

export default router;
