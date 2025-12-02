import { Payment } from "../models/payment.model.js";

// create/initialize the payment
const createPayment = async (req, res) => {
  try {
    const { orderId, amount, customer } = req.body;
    if (!orderId || !amount)
      return res.status(400).json({ error: "orderId and amount required" });

    // Build the payload
    const payload = {
      merchantId: process.env.PHONEPE_MERCHANT_ID,
      merchantTransactionId: orderId,
      amount: amount * 100, // check unit expected by PhonePe
      currency: "INR",
      // redirect/callback URLs
      callbackUrl: `${
        process.env.HOST || "https://yourdomain.com"
      }/api/payments/webhook`,
      customer: customer || {},
    };

    const payloadBase64 = base64(payload);
    const apiPath = "/v3/charge";
    const xVerify = computeXVerify(
      payloadBase64,
      apiPath,
      process.env.PHONEPE_SALT,
      process.env.PHONEPE_SALT_INDEX || "1"
    );

    // PhonePe base URL (sandbox)
    const url = `${process.env.PHONEPE_BASE_URL}${apiPath}`;

    // Make request to PhonePe
    const headers = {
      "Content-Type": "application/json",
      "X-VERIFY": xVerify,
      "X-ORIGIN": "YOUR_APP",
    };

    const phonepeResp = await axios.post(url, payload, { headers });

    // Save initial payment record
    const p = await Payment.create({
      orderId,
      amount,
      currency: "INR",
      customer,
      status: "INITIATED",
      phonepe: { rawResponse: phonepeResp.data },
    });

    // PhonePe may return a redirect / checkout token / deep link; return to frontend
    return res.json({ success: true, data: phonepeResp.data, payment: p });
  } catch (err) {
    console.error(err.response ? err.response.data : err.message);
    return res.status(500).json({
      error: "Server error",
      details: err.response ? err.response.data : err.message,
    });
  }
};

// webhook endpoint
const paymentWebhook = async (req, res) => {
  try {
    const body = req.body;
    const receivedXVerify = req.headers["x-verify"] || req.headers["X-VERIFY"];
    const callbackPath = "/v3/charge/callback";

    const ok = verifyCallbackSignature(
      body,
      callbackPath,
      process.env.PHONEPE_SALT,
      process.env.PHONEPE_SALT_INDEX || "1",
      receivedXVerify
    );
    if (!ok) {
      console.warn("Invalid X-VERIFY", receivedXVerify);
      return res.status(400).send("invalid signature");
    }

    const orderId =
      body.merchantTransactionId || body.merchantId || body.orderId; // adjust based on actual callback fields
    // Find payment and update
    const payment = await Payment.findOne({ orderId });
    if (!payment) {
      // optionally create a record
      await Payment.create({
        orderId,
        amount: body.amount || 0,
        status: body.status || "UNKNOWN",
        phonepe: { rawResponse: body },
        events: [{ payload: body }],
      });
    } else {
      payment.status = body.status || payment.status;
      payment.phonepe.transactionId =
        body.transactionId || payment.phonepe.transactionId;
      payment.phonepe.rawResponse = body;
      payment.events.push({ payload: body });
      await payment.save();
    }

    // Acknowledge to PhonePe quickly
    res.json({ status: "ok" });
  } catch (err) {
    console.error(err);
    res.status(500).send("error");
  }
};

const checkStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const payment = await Payment.findOne({ orderId });
    if (!payment) return res.status(404).json({ error: "not found" });
    res.json({ payment });
  } catch (error) {
    console.log("Error while checking status: ", error.message);
  }
};

export { createPayment, paymentWebhook, checkStatus };
