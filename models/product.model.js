import mongoose from "mongoose";
import { s3FileSchema } from "./s3_file_schema.model.js";

// product
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    description: { type: String, default: "" },
    key_features: [{ type: String }],
    technical_details: [{ type: String }],
    price: { type: String, required: true },
    product_type: { type: String, enum: ["Hardware", "Software"], required: true },
    images: [s3FileSchema],
    videos: [s3FileSchema],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ✅ Virtual ID
productSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

export const Product = mongoose.model("Product", productSchema);
