import mongoose from "mongoose";

const ScheduleDemoSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IotProduct", // ✅ relation with product
      required: true,
    },
    name: { type: String, required: true },
    email: { type: String, required: true },
    date: { type: String, required: true }, // e.g. "Fri Sep 19 2025"
    time: { type: String, required: true }, // e.g. "09:00 AM - 10:00 AM"
  },
  { timestamps: true }
);
// Virtual id
ScheduleDemoSchema.virtual("id").get(function () {
  return this._id.toHexString();
});
// Include virtuals in JSON
ScheduleDemoSchema.set("toJSON", { virtuals: true });

export const ScheduleDemo = mongoose.model("ScheduleDemo", ScheduleDemoSchema);
