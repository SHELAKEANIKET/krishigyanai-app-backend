import mongoose from "mongoose";

// type
const ProductTypeSchema = new mongoose.Schema(
  {
    productType: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

// Virtual id
ProductTypeSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

// Include virtuals in JSON
ProductTypeSchema.set("toJSON", { virtuals: true });

export const ProductType = mongoose.model("ProductType", ProductTypeSchema);

// main product
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    type: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProductType",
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
    images: [{ type: String }],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ✅ Virtual ID
productSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

export const Product = mongoose.model("Product", productSchema);
