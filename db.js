// db.js
import mongoose from "mongoose";
const connectDB = async () => {
  try {
    await mongoose.connect(
      "mongodb+srv://aniketshelake_db:mobile_app_db_2025@cluster0.7fkbiz2.mongodb.net/app_db",
      {
        useNewUrlParser: true,
      }
    );
    console.log("✅ MongoDB Connected...");
  } catch (err) {
    console.error("❌ MongoDB Connection Error:", err.message);
    process.exit(1);
  }
};

export default connectDB;

// New URL : mongodb+srv://aniketshelake_db:mobile_app_db_2025@cluster0.7fkbiz2.mongodb.net/?appName=Cluster0
// mongodb+srv://aniketshelake_db:mobile_app_db_2025@cluster0.7fkbiz2.mongodb.net/app_db

// OLD URL : mongodb://adminUser:MongoTrendAgri9090@145.223.22.169:27017/admin?authSource=admin
