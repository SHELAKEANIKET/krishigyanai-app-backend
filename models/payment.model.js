// import mongoose from "mongoose";

// const PaymentSchema = new mongoose.Schema(
//   {
//     orderId: { type: String, required: true, unique: true },
//     amount: { type: Number, required: true },
//     status: {
//       type: String,
//       enum: ["PENDING", "SUCCESS", "FAILED"],
//       default: "PENDING",
//     },
//     providerReferenceId: String, // PhonePe's internal ID
//     userId: String,
//     createdAt: { type: Date, default: Date.now },
//   },
//   {
//     timestamps: true,
//   }
// );

// export const Payment = mongoose.model("Payment", PaymentSchema);
