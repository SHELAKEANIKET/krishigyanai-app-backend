import mongoose from "mongoose";

// pest
const PestCropSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true }, // e.g., "EGGPLANT"
    name: { type: String, required: true, trim: true },
    scientific_name: { type: String, trim: true },
    category: { type: String, trim: true }, // e.g., "vegetable", "fruit"
  },
  { timestamps: true }
);

PestCropSchema.index({ name: 1 });

export const PestCrops = mongoose.model("PestCrops", PestCropSchema);

// Pest Disease
const PestDiseaseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    name_en: { type: String, trim: true },
    pathogen_class: {
      type: String,
      enum: [
        "insect",
        "disease",
        "deficiency",
        "others",
        "bacteria",
        "fungi",
        "virus",
        "mite",
        "weed",
        "additional",
      ],
      required: true,
    },
    scientific_name: { type: String, trim: true },
    eppo: { type: String, trim: true },
    severity: { type: Number, default: 0 },
    spread_risk: { type: String, trim: true }, // e.g., Low/Intermediate/High
    stages: [{ type: String }], // crop stages like ["flowering","vegetative"]
    symptoms: { type: String },
    trigger: { type: String },
    preventive_measures: [{ type: String }],
    chemical_treatment: { type: String },
    alternative_treatment: { type: String },
    pathogen_images: [
      {
        host_id: { type: String, ref: "PestCrops" }, // for host-specific images
        image_names: [{ type: String }],
      },
    ],
    version_number: { type: Number, default: 1 },
    is_activated: { type: Boolean, default: true },
  },
  { timestamps: true }
);

PestDiseaseSchema.index({ name: 1 });

export const PestDiseases = mongoose.model("PestDiseases", PestDiseaseSchema);

// Pest Crop-Disease Relation
const PestCropDiseaseSchema = new mongoose.Schema(
  {
    crop_id: { type: String, ref: "PestCrops", required: true },
    disease_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PestDiseases",
      required: true,
    },
  },
  { timestamps: true }
);

PestCropDiseaseSchema.index({ crop_id: 1, disease_id: 1 }, { unique: true });

export const PestCropDisease = mongoose.model(
  "PestCropDisease",
  PestCropDiseaseSchema
);
