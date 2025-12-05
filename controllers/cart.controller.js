import { Cart } from "../models/cart.model.js";
import { IotProduct } from "../models/iotProduct.model.js";
import { Product } from "../models/product.model.js";

// add to cart
const addToCart = async (req, res) => {
  try {
    const { userId, productId, count = 1, size, price, mrp } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({
        status: "error",
        message: "userId and productId are required",
      });
    }

    // Find pending cart
    let cart = await Cart.findOne({ userId, status: "pending" });

    if (!cart) {
      // Create a new cart
      cart = new Cart({
        userId,
        items: [
          {
            productId,
            productType: "Product", // ✅ must match enum
            size,
            price,
            mrp,
            count,
          },
        ],
        totalAmount: price * count,
        status: "pending",
      });
    } else {
      // Check if product exists in cart (same size)
      const itemIndex = cart.items.findIndex(
        (item) => item.productId.toString() === productId && item.size === size
      );

      if (itemIndex > -1) {
        cart.items[itemIndex].count += count;
        cart.items[itemIndex].price = price;
        cart.items[itemIndex].mrp = mrp;
      } else {
        cart.items.push({
          productId,
          productType: "Product", // ✅ must match enum
          size,
          price,
          mrp,
          count,
        });
      }

      // Update total amount
      cart.totalAmount = cart.items.reduce(
        (sum, item) => sum + item.price * item.count,
        0
      );
      cart.lastUpdated = new Date();
    }

    await cart.save();

    const totalItems = cart.items.reduce((sum, item) => sum + item.count, 0);

    return res.status(200).json({
      status: "success",
      message: "Product added to cart successfully",
      cartId: cart._id,
      totalItems,
      itemCount: count,
      items: cart.items,
    });
  } catch (err) {
    console.error("Add to cart error:", err.message);
    return res.status(500).json({
      status: "error",
      message: "Server error while adding product to cart",
    });
  }
};

// remove from cart
const removeFromCart = async (req, res) => {
  try {
    const { userId, productId, size, decrement = 1 } = req.body;

    console.log(" req.body:", req.body);

    if (!userId || !productId) {
      return res
        .status(400)
        .json({ status: "error", message: "userId and productId required" });
    }

    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res
        .status(404)
        .json({ status: "error", message: "Cart not found" });
    }

    // Find the item
    const itemIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId && item.size === size
    );

    if (itemIndex === -1) {
      return res
        .status(404)
        .json({ status: "error", message: "Item not found in cart" });
    }

    // Decrement count or remove
    cart.items[itemIndex].count -= decrement;
    if (cart.items[itemIndex].count <= 0) {
      cart.items.splice(itemIndex, 1); // remove if 0
    }

    // Update total amount
    cart.totalAmount = cart.items.reduce(
      (sum, item) => sum + item.price * item.count,
      0
    );
    cart.lastUpdated = new Date();

    await cart.save();

    const totalItems = cart.items.reduce((sum, item) => sum + item.count, 0);

    return res.status(200).json({
      status: "success",
      message: "Cart updated successfully",
      cartId: cart._id,
      totalItems,
      items: cart.items,
    });
  } catch (err) {
    console.error("Remove from cart error:", err.message);
    return res.status(500).json({ status: "error", message: "Server error" });
  }
};

// get cart by user
const getCartByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log("userId param:", userId);

    if (!userId || userId.trim() === "") {
      return res
        .status(400)
        .json({ status: "error", message: "userId required" });
    }

    // Find pending cart
    const cart = await Cart.findOne({ userId, status: "pending" });

    if (!cart || cart.items.length === 0) {
      return res.status(200).json({
        status: "success",
        message: "Cart is empty",
        items: [],
        totalItems: 0,
        totalAmount: 0,
        statusCart: "pending",
      });
    }

    // Fetch products separately based on type
    const itemsWithDetails = await Promise.all(
      cart.items.map(async (item) => {
        let productData = null;

        if (item.productType === "Product") {
          productData = await Product.findById(item.productId).select(
            "name images varieties"
          );
        } else if (item.productType === "IotProduct") {
          productData = await IotProduct.findById(item.productId).select(
            "title type image content"
          );
        }

        // Uniform structure for frontend
        return {
          _id: item._id,
          productId: productData || null,
          productType: item.productType,
          size: item.size,
          price: item.price,
          mrp: item.mrp,
          count: item.count,
          added_at: item.added_at,
          productTitle:
            item.productType === "Product"
              ? productData?.name || ""
              : item.productType === "IotProduct"
              ? productData?.title || ""
              : "",
        };
      })
    );

    const totalItems = cart.items.reduce((sum, item) => sum + item.count, 0);

    return res.status(200).json({
      status: "success",
      cartId: cart._id,
      items: itemsWithDetails,
      totalItems,
      totalAmount: cart.totalAmount,
      statusCart: cart.status,
    });
  } catch (err) {
    console.error("Get cart error:", err.message);
    return res.status(500).json({ status: "error", message: "Server error" });
  }
};

// add to cart iot product
const addToCartIotProduct = async (req, res) => {
  try {
    const { userId, productId, count = 1, price, mrp } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({
        status: "error",
        message: "userId and productId are required",
      });
    }

    // 🧩 Check if IoT Product exists
    const iotProduct = await IotProduct.findById(productId);
    if (!iotProduct) {
      return res.status(404).json({
        status: "error",
        message: "IoT Product not found",
      });
    }

    // 🛒 Find or create the user's cart
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      // create a new cart
      cart = new Cart({
        userId,
        items: [
          {
            productId,
            productType: "IotProduct", // 👈 flag for polymorphic use
            price,
            mrp,
            count,
          },
        ],
        totalAmount: price * count,
        status: "pending",
      });
    } else {
      // check if IoT product already exists in cart
      const itemIndex = cart.items.findIndex(
        (item) =>
          item.productId.toString() === productId &&
          item.productType === "IotProduct"
      );

      if (itemIndex > -1) {
        // increase quantity if already present
        cart.items[itemIndex].count += count;
        cart.items[itemIndex].price = price;
        cart.items[itemIndex].mrp = mrp;
      } else {
        // push new IoT product
        cart.items.push({
          productId,
          productType: "IotProduct",
          price,
          mrp,
          count,
        });
      }

      // update total amount
      cart.totalAmount = cart.items.reduce(
        (sum, item) => sum + item.price * item.count,
        0
      );
      cart.lastUpdated = new Date();
    }

    await cart.save();

    const totalItems = cart.items.reduce((sum, item) => sum + item.count, 0);

    return res.status(200).json({
      status: "success",
      message: "IoT product added to cart successfully",
      cartId: cart._id,
      totalItems,
      itemCount: count,
      items: cart.items,
    });
  } catch (err) {
    console.error("Add IoT product to cart error:", err.message);
    return res.status(500).json({
      status: "error",
      message: "Server error while adding IoT product",
    });
  }
};

// get iot cart items
const getIotCartItems = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        status: "error",
        message: "userId is required",
      });
    }

    // Find the user's cart with status 'pending'
    const cart = await Cart.findOne({ userId, status: "pending" });

    if (!cart || !cart.items.length) {
      return res.status(200).json({
        status: "success",
        items: [],
        totalItems: 0,
      });
    }

    // Filter only IoT products
    const iotItems = cart.items.filter(
      (item) => item.productType === "IotProduct"
    );

    // Populate each IoT product's title and id
    const detailedItems = await Promise.all(
      iotItems.map(async (item) => {
        const product = await IotProduct.findById(item.productId).select(
          "title id"
        );
        return {
          ...item.toObject(), // cart item details
          productTitle: product ? product.title : "Deleted Product",
          productId: product ? product.id : item.productId,
        };
      })
    );

    const totalItems = detailedItems.reduce((sum, item) => sum + item.count, 0);

    return res.status(200).json({
      status: "success",
      items: detailedItems,
      totalItems,
    });
  } catch (err) {
    console.error("Get IoT cart items error:", err.message);
    return res.status(500).json({
      status: "error",
      message: "Server error while fetching IoT cart items",
    });
  }
};

export {
  addToCart,
  removeFromCart,
  getCartByUser,
  addToCartIotProduct,
  getIotCartItems,
  // getUserCurrentCrops,
  // getCropsByState,
};
