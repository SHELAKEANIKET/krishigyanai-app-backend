import mongoose from "mongoose";
import { s3FileSchema } from "./s3_file_schema.model.js";

const cropDoctorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    image: {
      type: s3FileSchema,
      default: null,
    },
    diagnosis: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const CropDoctor = mongoose.model("CropDoctor", cropDoctorSchema);
