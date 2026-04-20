// import axios from "axios";
// import { Payment } from "../models/payment.model.js";
// import { v4 as uuidv4 } from "uuid";
// import phonePeClient from "../utils/phonepe.js";
// import { CreateSdkOrderRequest } from "pg-sdk-node";
// import crypto from "crypto";

// // PhonePe Config
// const PHONEPE_CLIENT_ID = process.env.PHONEPE_CLIENT_ID;
// const PHONEPE_CLIENT_SECRET = process.env.PHONEPE_CLIENT_SECRET;
// const PHONEPE_MERCHANT_ID = process.env.PHONEPE_MERCHANT_ID;
// const PHONEPE_BASE_URL =
//   process.env.NODE_ENV === "production"
//     ? "https://api.phonepe.com/apis/hermes"
//     : "https://api-preprod.phonepe.com/apis/hermes";

// if (!PHONEPE_CLIENT_ID || !PHONEPE_CLIENT_SECRET || !PHONEPE_MERCHANT_ID) {
//   throw new Error("Missing PhonePe environment variables");
// }

// // Get Access Token
// const getAccessToken = async () => {
//   try {
//     const response = await axios.post(
//       `${PHONEPE_BASE_URL}/v1/oauth/token`,
//       {
//         grant_type: "client_credentials",
//         client_id: PHONEPE_CLIENT_ID,
//         client_secret: PHONEPE_CLIENT_SECRET,
//       },
//       {
//         headers: {
//           "Content-Type": "application/json",
//         },
//       }
//     );

//     return response.data.access_token;
//   } catch (error) {
//     console.error("Token generation error:", error);
//     throw new Error("Failed to generate access token");
//   }
// };

// // Initiate Payment
// export const initiatePayment = async (req, res) => {
//   try {
//     const { amount, userId, description } = req.body;

//     // Validation
//     if (!amount || amount <= 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Amount must be greater than 0",
//       });
//     }

//     // Generate unique order ID
//     const orderId = `ORD_${Date.now()}_${uuidv4().slice(0, 8).toUpperCase()}`;
//     const amountInPaisa = Math.round(parseFloat(amount) * 100);

//     // Redirect URL - where PhonePe will redirect after payment
//     const redirectUrl = `${process.env.FRONTEND_URL}/payment-status?orderId=${orderId}`;

//     console.log(`💳 Creating payment: OrderID=${orderId}, Amount=₹${amount}`);

//     // Build payment request
//     const payRequest = StandardCheckoutPayRequest.builder()
//       .merchantOrderId(orderId)
//       .amount(amountInPaisa)
//       .redirectUrl(redirectUrl)
//       .build();

//     // Initiate payment
//     const response = await phonePeClient.pay(payRequest);

//     console.log(`✅ Payment URL generated for ${orderId}`);

//     // TODO: Save to your database
//     /* 
//         await db.orders.create({ 
//             orderId: orderId, 
//             userId: userId, 
//             amount: amount, 
//             description: description, 
//             status: 'PENDING', 
//             createdAt: new Date() 
//         }); 
//         */

//     // Return payment URL
//     res.json({
//       success: true,
//       message: "Payment initiated successfully",
//       data: {
//         orderId: orderId,
//         paymentUrl: response.redirectUrl,
//         amount: amount,
//         merchantId: process.env.PHONEPE_MERCHANT_ID,
//       },
//     });
//   } catch (error) {
//     console.error("❌ Payment creation error:", error);

//     if (error instanceof PhonePeException) {
//       return res.status(error.statusCode || 500).json({
//         success: false,
//         message: error.message,
//         errorCode: error.errorCode,
//       });
//     }

//     res.status(500).json({
//       success: false,
//       message: "Payment initiation failed. Please try again.",
//     });
//   }
// };

// // Check Payment Status
// export const checkPaymentStatus = async (req, res) => {
//   try {
//     const { orderId } = req.params;

//     if (!orderId) {
//       return res.status(400).json({
//         success: false,
//         message: "Order ID is required",
//       });
//     }

//     console.log(`🔍 Checking payment status for: ${orderId}`);

//     // Get status from PhonePe
//     const response = await phonePeClient.getOrderStatus(orderId);

//     const paymentData = {
//       orderId: response.merchantOrderId,
//       transactionId: response.transactionId,
//       status: response.state, // PENDING, COMPLETED, FAILED
//       amount: response.amount / 100,
//       paymentMethod: response.paymentInstrument?.type || "N/A",
//       responseCode: response.responseCode,
//     };

//     console.log(`✅ Payment status: ${response.state} for ${orderId}`);

//     // TODO: Update database
//     /* 
//         if (response.state === 'COMPLETED') { 
//             await db.orders.update({ 
//                 where: { orderId: orderId }, 
//                 data: { 
//                     status: 'COMPLETED', 
//                     transactionId: response.transactionId, 
//                     completedAt: new Date() 
//                 } 
//             }); 
//         } 
//         */

//     res.json({
//       success: true,
//       data: paymentData,
//     });
//   } catch (error) {
//     console.error("❌ Status check error:", error);

//     if (error instanceof PhonePeException) {
//       return res.status(error.statusCode || 404).json({
//         success: false,
//         message: error.message,
//       });
//     }

//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch payment status",
//     });
//   }
// };

// export const handleWebhook = async (req, res) => {
//   try {
//     const authHeader = req.headers["authorization"];
//     const bodyString = JSON.stringify(req.body);

//     // Validate callback authenticity
//     const isValid = await phonePeClient.validateCallback(
//       process.env.WEBHOOK_USERNAME,
//       process.env.WEBHOOK_PASSWORD,
//       authHeader,
//       bodyString
//     );

//     if (isValid) {
//       const { payload } = req.body;
//       const status = payload.state === "COMPLETED" ? "SUCCESS" : "FAILED";

//       await Transaction.findOneAndUpdate(
//         { merchantOrderId: payload.orderId },
//         { status, providerReferenceId: payload.transactionId }
//       );
//       return res.status(200).send("OK");
//     }
//     res.status(401).send("Invalid Webhook Signature");
//   } catch (error) {
//     res.status(500).send("Error");
//   }
// };
