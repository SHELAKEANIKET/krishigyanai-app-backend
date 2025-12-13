import { UserCrop } from "../models/crop.model.js";
import { Farm } from "../models/farm.model.js";

// add farm
const addFarm = async (req, res) => {
  try {
    const { userId, farmName, farmArea, unit, geojson } = req.body;

    if (!userId || !farmName || !farmArea || !unit || !geojson) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    // 🧠 1️⃣ Check if farm name already exists for this user (case-insensitive)
    const existingFarm = await Farm.findOne({
      userId,
      farmName: { $regex: new RegExp(`^${farmName}$`, "i") },
    });

    if (existingFarm) {
      return res.status(400).json({
        success: false,
        message: `Farm "${farmName}" already exists for this user.`,
      });
    }

    // 🧱 2️⃣ Create and save the new farm
    const farm = new Farm({
      userId,
      farmName,
      farmArea,
      unit,
      geojson,
    });

    await farm.save();

    res.status(200).json({
      success: true,
      message: "Farm added successfully",
      data: farm,
    });
  } catch (err) {
    console.error("❌ Error adding farm:", err.message);
    res.status(500).json({
      success: false,
      message: "Server error while adding farm",
      error: err.message,
    });
  }
};

// get farm by user id
const getFarmsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "Missing userId" });
    }

    const farms = await Farm.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Farms fetched successfully",
      data: farms,
    });
  } catch (err) {
    console.error("Error fetching farms:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

// get farm by id
const getFarmById = async (req, res) => {
  try {
    const { id } = req.params; // farm ID - param

    if (!id) {
      return res
        .status(400)
        .json({ success: false, message: "Missing farm ID" });
    }

    const farm = await Farm.findById(id);

    if (!farm) {
      return res
        .status(404)
        .json({ success: false, message: "Farm not found" });
    }

    res.status(200).json({
      success: true,
      message: "Farm fetched successfully",
      data: farm,
    });
  } catch (err) {
    console.error("Error fetching farm by ID:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

// update farm by id
const updateFarmById = async (req, res) => {
  try {
    const { id } = req.params;
    const { farmName, farmArea, unit, geojson } = req.body;

    const farm = await Farm.findById(id);
    if (!farm) {
      return res.status(404).json({
        success: false,
        message: "Farm not found",
      });
    }

    if (farmName) farm.farmName = farmName;
    if (farmArea) farm.farmArea = farmArea;
    if (unit) farm.unit = unit;
    if (geojson) farm.geojson = geojson;

    await farm.save();

    res.status(200).json({
      success: true,
      message: "Farm updated successfully",
      data: farm,
    });
  } catch (err) {
    console.error("Error updating farm:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

// delete farm by id
const deleteFarmById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the farm first
    const farm = await Farm.findById(id);
    if (!farm) {
      return res.status(404).json({
        success: false,
        message: "Farm not found",
      });
    }

    // Delete all user crops associated with this farm
    const deletedCrops = await UserCrop.deleteMany({
      farmId: id,
      userId: farm.userId,
    });

    // Delete the farm
    await Farm.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: `Farm and ${deletedCrops.deletedCount} related crop(s) deleted successfully`,
    });
  } catch (err) {
    console.error("Error deleting farm:", err);
    res.status(500).json({
      success: false,
      message: "Server error while deleting farm and its crops",
      error: err.message,
    });
  }
};

export {
  addFarm,
  getFarmsByUserId,
  getFarmById,
  updateFarmById,
  deleteFarmById,
};
