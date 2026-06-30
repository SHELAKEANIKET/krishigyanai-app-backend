import mongoose from "mongoose";

const mandiLocationSchema = new mongoose.Schema({
  market: {
    type: String,
    required: true,
    trim: true,
  },
  district: {
    type: String,
    required: true,
    trim: true,
  },
  state: {
    type: String,
    required: true,
    trim: true,
  },
  latitude: {
    type: Number,
    required: true,
  },
  longitude: {
    type: Number,
    required: true,
  },
}, {
  timestamps: true
});

// Compound index to quickly find cached locations and ensure uniqueness per market/district/state
mandiLocationSchema.index({ market: 1, district: 1, state: 1 }, { unique: true });

export const MandiLocation = mongoose.model("MandiLocation", mandiLocationSchema);
