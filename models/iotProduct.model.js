import mongoose from "mongoose";

const IotProductSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, required: true, enum: ["software", "hardware"] }, // product type
    image: { type: String, required: true }, // store image filename or URL
    content: { type: String, required: true }, // CKEditor HTML content
  },
  { timestamps: true }
);

// Virtual id
IotProductSchema.virtual("id").get(function () {
  return this._id.toHexString();
});
// Include virtuals in JSON
IotProductSchema.set("toJSON", { virtuals: true });

export const IotProduct = mongoose.model("IotProduct", IotProductSchema);
