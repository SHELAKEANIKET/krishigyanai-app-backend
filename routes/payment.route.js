import express from "express";
import { createPayment, paymentWebhook } from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/create", createPayment);
router.post("/webhook", paymentWebhook);
router.get("/status/:orderId", paymentWebhook);


export default router;