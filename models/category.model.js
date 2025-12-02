import mongoose from "mongoose";

// category
const CategorySchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    image: { type: String, default: null },
  },
  { timestamps: true }
);

// Add a virtual "id"
CategorySchema.virtual("id").get(function () {
  return this._id.toHexString();
});

// Ensure virtuals are included in JSON responses
CategorySchema.set("toJSON", {
  virtuals: true,
});

export const Category = mongoose.model("Category", CategorySchema);
