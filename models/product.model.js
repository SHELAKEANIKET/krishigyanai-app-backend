import mongoose from "mongoose";

// product
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    description: { type: String, default: "" },
    varieties: [
      {
        variety: { type: String, required: true },
        mrp: { type: Number, required: true },
        price: { type: Number, required: true },
      },
    ],
    images: [
      {
        url: { type: String, required: true },
      },
    ],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ✅ Virtual ID
productSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

export const Product = mongoose.model("Product", productSchema);
