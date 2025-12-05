import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true,
  },

  userId: {
    type: String,
    required: true,
  },

  phone: {
    type: String,
    required: true,
  },

  amount: {
    type: Number,
    required: true, // INR
  },

  amountPaise: {
    type: Number,
    required: true, // paise for PhonePe
  },

  status: {
    type: String,
    enum: ["INITIATED", "SUCCESS", "FAILED", "PENDING"],
    default: "INITIATED",
  },

  metaInfo: {
    type: Object,
    default: {},
  },

  phonepeToken: {
    type: String,
    default: null,
  },

  transactionDetails: {
    type: Object,
    default: {},
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const Payment = mongoose.model("Payment", PaymentSchema);
