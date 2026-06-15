import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";
import connectDB from "./db.js";
import { fileURLToPath } from "url";

dotenv.config();

import cartRoutes from "./routes/cart.route.js";
import categoryRoutes from "./routes/category.route.js";
import chatRoute from "./routes/chat.route.js";
import cropRoute from "./routes/crop.route.js";
import farmRoute from "./routes/farm.route.js";
import iotProductRoutes from "./routes/iotProduct.route.js";
import postRoutes from "./routes/post.route.js";
import productRoutes from "./routes/product.route.js";
import scheduleRoutes from "./routes/schedule.route.js";
import schemeRoutes from "./routes/scheme.route.js";
import translateRoutes from "./routes/translate.route.js";
import userRoutes from "./routes/user.route.js";
import agriRoutes from "./routes/agri.route.js";
// import paymentRoutes from "./routes/payment.route.js";
import cropDoctorRoutes from "./routes/cropDoctor.route.js";
import otherRoutes from "./routes/other.route.js";  
import otpRoutes from "./routes/otp.route.js";
import mandiPrices from "./routes/mandiPrice.route.js";
import khataRoutes from "./routes/khata.route.js";

const app = express();
const PORT = process.env.PORT || 3001;

// connect to mongo db
connectDB(); // make sure this points to your db.js

// ✅ Print DB name when connected
mongoose.connection.once("open", () => {
  console.log(
    `✅ Connected to MongoDB database: ${mongoose.connection.db.databaseName}`
  );
});

// ✅ Middleware
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Increase JSON and URL-encoded payload limit
app.use(express.json({ limit: "200mb" }));
app.use(express.urlencoded({ limit: "200mb", extended: true }));

// ✅ Root route
app.get("/", (req, res) => {
  res.send("Welcome to MongoDB API 🚀");
});

// ✅ routes
app.use("/api/cart", cartRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/chat", chatRoute);
app.use("/api/crop", cropRoute);
app.use("/api/farm", farmRoute);
app.use("/api/iot-product", iotProductRoutes);
app.use("/api/other", otherRoutes);
app.use("/api/post", postRoutes);
app.use("/api/product", productRoutes);
app.use("/api/schedule", scheduleRoutes);
app.use("/api/scheme", schemeRoutes);
app.use("/api/translate", translateRoutes);
app.use("/api/user", userRoutes);
// app.use("/api/payments", paymentRoutes);
app.use("/api/crop-doctor", cropDoctorRoutes);
app.use("/api", agriRoutes);
app.use("/api/otp", otpRoutes);
app.use("/api/mandi", mandiPrices);
app.use("/api/khata", khataRoutes);

// Serve uploads
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
