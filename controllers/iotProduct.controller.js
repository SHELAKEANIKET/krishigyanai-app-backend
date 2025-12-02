import { IotProduct } from "../models/iotProduct.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

// add iot product
const addIotProduct = async (req, res) => {
  try {
    const { title, type, content } = req.body;
    const imageFile = req.file;

    if (!title || !type || !content || !imageFile) {
      return res.status(400).json({
        status: "error",
        message: "All fields (title, type, content, image) are required",
      });
    }

    // ⬆️ Upload image to Cloudinary using your helper
    const uploadResult = await uploadOnCloudinary(
      imageFile.path,
      "iotProducts"
    );

    if (!uploadResult) {
      return res.status(500).json({
        status: "error",
        message: "Image upload failed",
      });
    }

    const imagePath = uploadResult.secure_url;

    const newProduct = new IotProduct({
      title: title.trim(),
      type: type.trim().toLowerCase(),
      image: imagePath,
      content,
    });

    await newProduct.save();

    res.status(201).json({
      status: "success",
      message: "IoT Product added successfully",
      product: newProduct,
    });
  } catch (err) {
    console.error("Add IoT Product Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// get all iot product
const getAllIotProducts = async (req, res) => {
  try {
    const products = await IotProduct.find().sort({ createdAt: 1 }); // latest first

    res.status(200).json({
      status: "success",
      count: products.length,
      products,
    });
  } catch (err) {
    console.error("Get IoT Products Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// update iot product
const updateIotProduct = async (req, res) => {
  try {
    const id = req.params.id;

    const { title, type, content } = req.body;
    if (!id || !title || !type || !content) {
      return res.status(400).json({
        status: "error",
        message: "ID, title, type, and content are required",
      });
    }

    const product = await IotProduct.findById(id);
    if (!product)
      return res
        .status(404)
        .json({ status: "error", message: "Product not found" });

    // Update fields
    product.title = title.trim();
    product.type = type.trim().toLowerCase();
    product.content = content;

    // 🚀 Cloudinary upload if new image is provided
    if (req.file) {
      const uploadResult = await uploadOnCloudinary(
        req.file.path,
        "iotProducts"
      );
      if (uploadResult) {
        product.image = uploadResult.secure_url;
      }
    }

    await product.save();

    res.status(200).json({
      status: "success",
      message: "IoT Product updated successfully",
      product,
    });
  } catch (err) {
    console.error("Update IoT Product Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// delete iot product
const deleteIotProduct = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id)
      return res
        .status(400)
        .json({ status: "error", message: "Product ID is required" });

    const product = await IotProduct.findById(id);
    if (!product)
      return res
        .status(404)
        .json({ status: "error", message: "Product not found" });

    await IotProduct.findByIdAndDelete(id);

    res
      .status(200)
      .json({ status: "success", message: "IoT Product deleted successfully" });
  } catch (err) {
    console.error("Delete IoT Product Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// get iot product by id
const getIotProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res
        .status(400)
        .json({ status: "error", message: "Product ID is required" });
    }

    const product = await IotProduct.findById(id);

    if (!product) {
      return res
        .status(404)
        .json({ status: "error", message: "Product not found" });
    }

    res.status(200).json({
      status: "success",
      product,
    });
  } catch (err) {
    console.error("Get IoT Product by ID Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

export {
  addIotProduct,
  getAllIotProducts,
  updateIotProduct,
  deleteIotProduct,
  getIotProductById,
};
