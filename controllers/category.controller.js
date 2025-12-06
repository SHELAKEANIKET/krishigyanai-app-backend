import { Category } from "../models/category.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import slugify from "slugify";

// add category
const addCategory = async (req, res) => {
  try {
    const { category } = req.body;

    if (!category) {
      return res
        .status(400)
        .json({ status: "error", message: "Category name is required" });
    }

    const slug = slugify(category, { lower: true, strict: true });

    // Check duplicate
    const existing = await Category.findOne({ slug });
    if (existing) {
      return res
        .status(400)
        .json({ status: "error", message: "Category already exists" });
    }

    let imagePath = null;

    // 🚀 Upload to Cloudinary
    if (req.file) {
      const uploadResult = await uploadOnCloudinary(
        req.file.path,
        "categories"
      );

      if (uploadResult) {
        imagePath = uploadResult.secure_url;
      }
    }

    const newCategory = new Category({
      category,
      slug,
      image: imagePath,
    });

    await newCategory.save();

    res.status(201).json({
      status: "success",
      data: newCategory,
    });
  } catch (err) {
    console.error("Add Category Error:", err.message);
    res.status(500).json({
      status: "error",
      message: "Server error",
    });
  }
};

// update category
const updateCategory = async (req, res) => {
  try {
    // ID can come from body or params
    const id = req.body.id || req.params.id;

    if (!id) {
      return res
        .status(400)
        .json({ status: "error", message: "Category ID is required" });
    }

    // Check existing category
    const existingCategory = await Category.findById(id.trim());
    if (!existingCategory) {
      return res
        .status(404)
        .json({ status: "error", message: "Category not found" });
    }

    // Update name & slug if provided
    if (req.body.category) {
      existingCategory.category = req.body.category;
      existingCategory.slug = slugify(req.body.category, {
        lower: true,
        strict: true,
      });
    }

    // 🚀 Cloudinary upload if new image is provided
    if (req.file) {
      const uploadResult = await uploadOnCloudinary(
        req.file.path,
        "categories"
      );
      if (uploadResult) {
        existingCategory.image = uploadResult.secure_url;
      }
    }

    await existingCategory.save();

    res.status(200).json({
      status: "success",
      message: "Category updated successfully",
      data: existingCategory,
    });
  } catch (err) {
    console.error("Update Category Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// delete category
const deleteCategory = async (req, res) => {
  try {
    // Get id either from body or params
    const id = req.body.id || req.params.id;

    if (!id) {
      return res
        .status(400)
        .json({ status: "error", message: "Category ID is required" });
    }

    // Find and delete
    const deletedCategory = await Category.findByIdAndDelete(id.trim());

    if (!deletedCategory) {
      return res
        .status(404)
        .json({ status: "error", message: "Category not found" });
    }

    res.status(200).json({
      status: "success",
      message: "Category deleted successfully",
      data: deletedCategory,
    });
  } catch (err) {
    console.error("Delete Category Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// get categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 }); // latest first

    res.status(200).json({
      status: "success",
      count: categories.length,
      data: categories,
    });
  } catch (err) {
    console.error("Get Categories Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

export { addCategory, updateCategory, deleteCategory, getCategories };
