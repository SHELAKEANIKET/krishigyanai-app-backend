import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, required: true },
        productType: {
          type: String,
          enum: ["Product", "IotProduct"],
          default: "Product",
        }, // <--- NEW field
        size: { type: String },
        price: { type: Number, required: true },
        mrp: { type: Number },
        count: { type: Number, default: 1 },
        added_at: { type: Date, default: Date.now },
      },
    ],
    totalAmount: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["pending", "completed", "cancelled"],
      default: "pending",
    },
  },
  { collection: "carts" }
);

export const Cart = mongoose.model("Cart", cartSchema);
