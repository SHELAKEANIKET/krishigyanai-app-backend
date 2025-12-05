import express from "express";
import {
  createPayment,
  paymentStatus,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/initialize-payment", createPayment);
router.get("/payment-status", paymentStatus);

export default router;
