import mongoose from "mongoose";

const stageSchema = new mongoose.Schema({
  stage_name: { type: String, required: true },
  time_period: { type: String },
  description: { type: String },
  recommended_pesticides: [{ type: String }], // array of strings
  time_duration: { type: String }, // e.g., "10-19"
});

const cropSchema = new mongoose.Schema({
  crop_name: { type: String, required: true, unique: true },
  category: { type: String, required: true }, // e.g., Vegetables, Fruits, etc.
  image: { type: String },
  stages: [stageSchema], // array of stage subdocuments
  created_at: { type: Date, default: Date.now },
});

export const CropMaster = mongoose.model("CropMaster", cropSchema);

// user crop
const UserCropSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    farmId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farm",
      required: true,
    },
    cropId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CropMaster",
      required: true,
    },
    area: { type: Number, required: true },
    unit: { type: String, enum: ["acre", "hectare"], default: "acre" },
    sowing_date: { type: Date, required: true },
  },
  { timestamps: true }
);
export const UserCrop = mongoose.model("UserCrop", UserCropSchema);
