import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true }, // your internal order id
  amount: { type: Number, required: true }, // in paise
  currency: { type: String, default: "INR" },
  customer: {
    name: String,
    phone: String,
    email: String,
  },
  phonepe: {
    transactionId: String, // PhonePe txn id
    rawResponse: mongoose.Schema.Types.Mixed, // store any raw response
  },
  status: { type: String, default: "INITIATED" }, // INITIATED, PENDING, SUCCESS, FAILED
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  events: [
    {
      // store webhook events for audit
      at: { type: Date, default: Date.now },
      payload: mongoose.Schema.Types.Mixed,
    },
  ],
});

PaymentSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

export const Payment = mongoose.model("Payment", PaymentSchema);
