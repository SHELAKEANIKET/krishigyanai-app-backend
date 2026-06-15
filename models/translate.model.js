import mongoose from "mongoose";

const TranslationSchema = new mongoose.Schema({
  originalText: {
    type: String,
    required: true,
    trim: true,
  },
  targetLanguage: {
    type: String,
    required: true,
  },
  translatedText: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

TranslationSchema.index(
  { originalText: 1, targetLanguage: 1 },
  { unique: true },
);

export const Translation = mongoose.model("Translation", TranslationSchema);
