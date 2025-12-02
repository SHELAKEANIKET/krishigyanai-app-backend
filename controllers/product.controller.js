import { User } from "../models/user.model.js";
import { ProductType, Product } from "../models/product.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

// get products
const getProducts = async (req, res) => {
  try {
    const products = await User.find({}); // from Product
    res.status(200).json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// add product type
const addProductType = async (req, res) => {
  try {
    const { productType } = req.body;

    if (!productType) {
      return res
        .status(400)
        .json({ status: "error", message: "Product type is required" });
    }

    const slug = slugify(productType, { lower: true, strict: true });

    // check duplicate
    const existing = await ProductType.findOne({ slug });
    if (existing) {
      return res
        .status(400)
        .json({ status: "error", message: "Product type already exists" });
    }

    const newProductType = new ProductType({
      productType,
      slug,
    });

    await newProductType.save();

    res.status(201).json({
      status: "success",
      message: "Product type added successfully",
      data: newProductType,
    });
  } catch (err) {
    console.error("Add ProductType Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// get product types
const getProductTypes = async (req, res) => {
  try {
    const productTypes = await ProductType.find().sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: productTypes.length,
      data: productTypes,
    });
  } catch (err) {
    console.error("Get ProductTypes Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// update product type
const updateProductType = async (req, res) => {
  upload(req, res, async function (err) {
    try {
      if (err) {
        return res.status(400).json({
          status: "error",
          message: "Upload failed",
          error: err.message,
        });
      }

      // Now req.body will have the FormData fields
      const { id, productType } = req.body;

      if (!id) {
        return res
          .status(400)
          .json({ status: "error", message: "Product Type ID is required" });
      }

      const existing = await ProductType.findById(id.trim());
      if (!existing) {
        return res
          .status(404)
          .json({ status: "error", message: "Product Type not found" });
      }

      if (productType) {
        existing.productType = productType;
        existing.slug = slugify(productType, { lower: true, strict: true });
      }

      await existing.save();

      res.status(200).json({
        status: "success",
        message: "Product Type updated successfully",
        data: existing,
      });
    } catch (err) {
      console.error("Update ProductType Error:", err.message);
      res.status(500).json({ status: "error", message: "Server error" });
    }
  });
};

// delete product type
const deleteProductType = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res
        .status(400)
        .json({ status: "error", message: "Product Type ID is required" });
    }

    const existing = await ProductType.findById(id.trim());
    if (!existing) {
      return res
        .status(404)
        .json({ status: "error", message: "Product Type not found" });
    }

    await ProductType.findByIdAndDelete(id.trim());

    res.status(200).json({
      status: "success",
      message: "Product Type deleted successfully",
    });
  } catch (err) {
    console.error("Delete ProductType Error:", err.message);
    res.status(500).json({ status: "error", message: "Server error" });
  }
};

// add product
const addProduct = async (req, res) => {
  try {
    const { name, slug, category, type, status, description, varieties } =
      req.body;

    // Validate required fields
    if (!name || !slug || !category || !type || !status || !description) {
      return res.status(400).json({
        status: "error",
        message: "All fields are required",
      });
    }

    // Parse varieties JSON
    let varietiesArray = [];
    try {
      varietiesArray = JSON.parse(varieties);
    } catch (e) {
      return res.status(400).json({
        status: "error",
        message: "Invalid varieties format",
      });
    }

    // Validate images
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: "error",
        message: "At least one image is required",
      });
    }

    //  Upload all images to Cloudinary
    let productImages = [];

    for (const file of req.files) {
      const uploadResult = await uploadOnCloudinary(file, "products");

      if (uploadResult) {
        productImages.push({
          url: uploadResult.secure_url,
        });
      }
    }

    const product = new Product({
      name,
      slug,
      category,
      type,
      status,
      description,
      varieties: varietiesArray,
      images: productImages,
    });

    await product.save();

    res.status(200).json({
      status: "success",
      message: "Product added successfully",
      data: product,
    });
  } catch (error) {
    console.error("Add Product Error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Server error while adding product",
    });
  }
};

// update product
const updateProduct = async (req, res) => {
  try {
    const productId = req.params.id;

    // Check if product exists
    const existingProduct = await Product.findById(productId);
    if (!existingProduct) {
      return res.status(404).json({
        status: "error",
        message: "Product not found",
      });
    }

    const {
      name,
      slug,
      category,
      type,
      status,
      description,
      varieties,
      replaceImages, // optional: true/false
    } = req.body;

    // Parse varieties JSON
    let varietiesArray = existingProduct.varieties; // default old
    if (varieties) {
      try {
        varietiesArray = JSON.parse(varieties);
      } catch (e) {
        return res.status(400).json({
          status: "error",
          message: "Invalid varieties format",
        });
      }
    }

    // 🚀 Handle images
    let finalImages = existingProduct.images || []; // default old images

    if (req.files && req.files.length > 0) {
      const newImages = [];

      const uploaded = await uploadOnCloudinary(req.file.path, "products");

      if (uploaded) {
        newImages.push({
          url: uploaded.secure_url,
        });
      }
    }

    finalImages =
      replaceImages === "true" ? newImages : [...finalImages, ...newImages];

    // Update product
    existingProduct.name = name || existingProduct.name;
    existingProduct.slug = slug || existingProduct.slug;
    existingProduct.category = category || existingProduct.category;
    existingProduct.type = type || existingProduct.type;
    existingProduct.status = status || existingProduct.status;
    existingProduct.description = description || existingProduct.description;
    existingProduct.varieties = varietiesArray;
    existingProduct.images = finalImages;

    await existingProduct.save();

    res.status(200).json({
      status: "success",
      message: "Product updated successfully",
      data: existingProduct,
    });
  } catch (error) {
    console.error("Update Product Error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Server error while updating product",
    });
  }
};

// get all products
const getAllProducts = async (req, res) => {
  try {
    let products = await Product.find()
      .populate({
        path: "category",
        select: "category slug",
        options: { lean: true },
      })
      .populate({
        path: "type",
        select: "productType slug",
        options: { lean: true },
      })
      .sort({ createdAt: -1 })
      .lean();

    // ✅ Add 'id' to each product and to each variety
    products = products.map((p) => ({
      ...p,
      id: p._id.toString(),
      varieties: p.varieties.map((v) => ({
        ...v,
        id: v._id.toString(),
      })),
    }));

    res.status(200).json({
      status: "success",
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Get All Products Error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Server error while fetching products",
    });
  }
};

// get products by category
const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params; // category ID

    if (!category) {
      return res.status(400).json({
        status: "error",
        message: "Category ID is required",
      });
    }

    let products = await Product.find({ category })
      .populate({
        path: "category",
        select: "category slug",
        options: { lean: true },
      })
      .populate({
        path: "type",
        select: "productType slug",
        options: { lean: true },
      })
      .sort({ createdAt: -1 })
      .lean();

    // ✅ Add 'id' field
    products = products.map((p) => ({
      ...p,
      id: p._id.toString(),
    }));

    res.status(200).json({
      status: "success",
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("Get Products by Category Error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Server error while fetching products by category",
    });
  }
};

// get product by id
const getProductById = async (req, res) => {
  try {
    const { id } = req.params; // product ID

    if (!id) {
      return res.status(400).json({
        status: "error",
        message: "Product ID is required",
      });
    }

    const product = await Product.findOne({ _id: id })
      .populate({
        path: "category",
        select: "category slug",
        options: { lean: true },
      })
      .populate({
        path: "type",
        select: "productType slug",
        options: { lean: true },
      })
      .lean();

    if (!product) {
      return res.status(404).json({
        status: "error",
        message: "Product not found",
      });
    }

    res.status(200).json({
      status: "success",
      data: product,
    });
  } catch (error) {
    console.error("Get Product by ID Error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Server error while fetching product",
    });
  }
};

// delete product by id
const deleteProductById = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        status: "error",
        message: "Product ID is required",
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        status: "error",
        message: "Product not found",
      });
    }

    await Product.deleteOne({ _id: id });

    res.status(200).json({
      status: "success",
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Server error while deleting product",
    });
  }
};

export {
  getProducts,
  addProductType,
  getProductTypes,
  updateProductType,
  deleteProductType,
  addProduct,
  updateProduct,
  getAllProducts,
  getProductsByCategory,
  getProductById,
  deleteProductById,
};
