import mongoose from "mongoose";

const TranslationSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    translations: {
      en: { type: String },
      hi: { type: String },
      mr: { type: String },
      ta: { type: String },
      te: { type: String },
      ur: { type: String },
    },
    autoTranslated: { type: Boolean, default: false },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

TranslationSchema.index({ text: 1 }, { unique: true });

export const Translation = mongoose.model("Translation", TranslationSchema);
