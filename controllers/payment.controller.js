import { Payment } from "../models/payment.model.js";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";

// ENV variables
const CLIENT_ID = process.env.PHONEPE_CLIENT_ID;
const CLIENT_VERSION = process.env.PHONEPE_CLIENT_VERSION;
const CLIENT_SECRET = process.env.PHONEPE_CLIENT_SECRET;
const MERCHANT_ID = process.env.PHONEPE_MERCHANT_ID;

const AUTH_URL = process.env.PHONEPE_AUTH_URL;
const CREATE_ORDER_URL = process.env.PHONEPE_CREATE_ORDER_URL;
const STATUS_URL = process.env.PHONEPE_STATUS_URL;

if (!CLIENT_ID || !CLIENT_VERSION || !CLIENT_SECRET) {
  console.error("Missing PhonePe Credentials");
  process.exit(1);
}

let accessToken = null;
let tokenExpiry = 0;

// Get PhonePe access token
const getAccessToken = async () => {
  if (accessToken && Date.now() < tokenExpiry) return accessToken;

  try {
    const response = await axios.post(
      AUTH_URL,
      new URLSearchParams({
        client_id: CLIENT_ID,
        client_version: CLIENT_VERSION,
        client_secret: CLIENT_SECRET,
        grant_type: "client_credentials",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          accept: "application/json",
        },
      }
    );

    accessToken = response.data.access_token;
    tokenExpiry = Date.now() + response.data.expires_in * 1000 - 60000;

    console.log("Access Token fetched:", accessToken);

    return accessToken;
  } catch (err) {
    console.error("Auth token error", err?.response?.data || err.message);
  }
};

// PAYMENT INITIALIZATION
const createPayment = async (req, res) => {
  try {
    const { phone, amount, userId } = req.body;

    if (!phone || !amount || !userId) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid parameters" });
    }

    const transactionId = uuidv4();
    const authToken = await getAccessToken();

    const orderPayload = {
      merchantOrderId: transactionId,
      amount: Number(amount) * 100, // paise
      expireAfter: 1200,
      metaInfo: { userId, phone },
      paymentFlow: { type: "PG_CHECKOUT" },
    };

    const orderResponse = await axios.post(CREATE_ORDER_URL, orderPayload, {
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `O-Bearer ${authToken}`,
      },
    });

    const { token } = orderResponse.data;

    // SAVE PAYMENT RECORD IN DATABASE
    const paymentRecord = await Payment.create({
      orderId: transactionId,
      userId,
      phone,
      amount,
      amountPaise: Number(amount) * 100,
      status: "INITIATED",
      metaInfo: { userId, phone },
      phonepeToken: token,
      transactionDetails: orderResponse.data,
    });

    // SDK Payload for frontend
    const sdkPayload = {
      orderId: transactionId,
      merchantId: MERCHANT_ID,
      token: token,
      paymentMode: { type: "PAY_PAGE" },
    };

    res.json({
      success: true,
      request: JSON.stringify(sdkPayload),
      transactionId,
    });
  } catch (err) {
    console.error("Payment Init Error:", err?.response?.data || err.message);
    res.status(500).json({
      success: false,
      message: "Payment init failed",
      error: err?.response?.data,
    });
  }
};

// PAYMENT STATUS
const paymentStatus = async (req, res) => {
  try {
    const { transactionId } = req.query; // ✅ THIS MUST BE YOUR UUID

    if (!transactionId) {
      return res.status(400).json({
        success: false,
        message: "transactionId is required",
      });
    }

    const authToken = await getAccessToken();

    const statusUrl = `https://api-preprod.phonepe.com/apis/pg-sandbox/checkout/v2/order/${transactionId}/status`;

    const response = await axios.get(statusUrl, {
      headers: {
        accept: "application/json",
        Authorization: `O-Bearer ${authToken}`,
      },
    });

    const paymentStatus = response.data.state; 

    // ✅ UPDATE DATABASE
    await Payment.findOneAndUpdate(
      { orderId: transactionId }, // ✅ UUID MATCH
      {
        status: paymentStatus,
        transactionDetails: response.data,
      }
    );

    res.json({
      success: true,
      paymentStatus,
    });
  } catch (error) {
    console.error("Status Error:", error.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: "Status check failed",
      error: error.response?.data || error.message,
    });
  }
};

export { createPayment, paymentStatus };
