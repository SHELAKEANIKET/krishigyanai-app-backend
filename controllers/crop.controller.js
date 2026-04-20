import { CropMaster } from "../models/crop.model.js";
import { Farm } from "../models/farm.model.js";
import { uploadToS3 } from "../utils/s3Upload.js";
import { deleteFromS3 } from "../utils/s3Delete.js";
import { UserCrop } from "../models/crop.model.js";
import axios from "axios";

// admin add crop
const adminaddCrop = async (req, res) => {
  try {
    const { crop_name, category, stages } = req.body;

    // ===== Validation =====
    if (!crop_name || !category) {
      return res.status(400).json({
        status: "error",
        message: "Crop name and category are required",
      });
    }

    // ===== Parse stages (stringified JSON from frontend) =====
    let parsedStages = [];
    try {
      if (stages) {
        parsedStages = JSON.parse(stages);
      }
    } catch (parseErr) {
      console.error("Invalid stages JSON:", parseErr);
      return res.status(400).json({
        status: "error",
        message: "Invalid stages format",
      });
    }

    // ===== Check duplicate =====
    const existing = await CropMaster.findOne({
      crop_name: crop_name.trim(),
    });

    if (existing) {
      return res.status(400).json({
        status: "error",
        message: "Crop already exists",
      });
    }

    // 🚀 upload image to S3
    let imagePath = null;
    if (req.file) {
      const uploaded = await uploadToS3(req.file, "admin");
      if (!uploaded.url) {
        uploaded.url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploaded.key}`;
      }
      imagePath = uploaded;
    }

    // ===== Create new crop entry =====
    const newCrop = new CropMaster({
      crop_name,
      category,
      image: imagePath,
      stages: parsedStages,
      created_at: new Date(),
    });

    await newCrop.save();

    res.status(201).json({
      status: "success",
      message: "Crop added successfully",
      data: newCrop,
    });
  } catch (error) {
    console.error("Add Crop Error:", error);
    res.status(500).json({
      status: "error",
      message: "Server error",
    });
  }
};

// get all crops
const getAllCrops = async (req, res) => {
  try {
    const crops = await CropMaster.find().sort({ created_at: -1 }); // latest first

    if (!crops || crops.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "No crops found",
      });
    }

    res.status(200).json({
      status: "success",
      count: crops.length,
      data: crops,
    });
  } catch (error) {
    console.error("Get Crops Error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Server error while fetching crops",
    });
  }
};

// update crop by id
const updateCropById = async (req, res) => {
  try {
    const { id } = req.params;

    // 🧠 Parse request body (stages may come as JSON string)
    let { crop_name, category, stages } = req.body;

    if (stages && typeof stages === "string") {
      try {
        stages = JSON.parse(stages);
      } catch (e) {
        return res.status(400).json({
          status: "error",
          message: "Invalid stages format (must be JSON array)",
        });
      }
    }

    // 🔍 Find existing crop
    const crop = await CropMaster.findById(id);
    if (!crop) {
      return res.status(404).json({
        status: "error",
        message: "Crop not found",
      });
    }

    let imagePath = crop.image; // keep old if no new file

    // 🚀 upload image to S3
    if (req.file) {
      const uploaded = await uploadToS3(req.file, "admin");
      if (!uploaded.url) {
        uploaded.url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploaded.key}`;
      }

      if (crop.image?.key) {
        await deleteFromS3(crop.image.key);
      }

      imagePath = uploaded;
    }

    // 📝 Update crop fields
    crop.crop_name = crop_name || crop.crop_name;
    crop.category = category || crop.category;
    crop.image = imagePath;
    if (Array.isArray(stages)) crop.stages = stages;

    // 💾 Save updated crop
    await crop.save();

    res.status(200).json({
      status: "success",
      message: "✅ Crop updated successfully",
      data: crop,
    });
  } catch (error) {
    console.error("Update Crop Error:", error);
    res.status(500).json({
      status: "error",
      message: "❌ Server error while updating crop",
      error: error.message,
    });
  }
};

// delete crop by id
const deleteCropById = async (req, res) => {
  try {
    const { id } = req.params;
    const crop = await CropMaster.findById(id);

    if (!crop) {
      return res.status(404).json({
        status: "error",
        message: "Crop not found",
      });
    }

    if (crop.image?.key) {
      await deleteFromS3(crop.image.key);
    }

    await CropMaster.findByIdAndDelete(id);

    res.status(200).json({
      status: "success",
      message: "Crop deleted successfully",
    });
  } catch (error) {
    console.error("Delete Crop Error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Server error while deleting crop",
    });
  }
};

// add user crop
const addUserCrop = async (req, res) => {
  try {
    const { userId, farmId, cropId, area, unit, sowing_date } = req.body;

    // 🔹 Validate required fields
    if (!userId || !farmId || !cropId || !area || !unit || !sowing_date) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // 🔹 Get the farm
    const farm = await Farm.findById(farmId);
    if (!farm) {
      return res
        .status(404)
        .json({ success: false, message: "Farm not found" });
    }

    // 🔹 Define conversion helpers
    const toAcre = (value, fromUnit) =>
      fromUnit === "hectare" ? parseFloat(value) * 2.47105 : parseFloat(value);

    const toHectare = (value, fromUnit) =>
      fromUnit === "acre" ? parseFloat(value) / 2.47105 : parseFloat(value);

    // 🔹 Convert farm area to acres for comparison
    const farmAreaAcre = toAcre(farm.farmArea, farm.unit);

    // 🔹 Convert requested crop area to acres
    const newCropAreaAcre = toAcre(area, unit);

    // 🔹 Get all crops already added for this farm
    const existingCrops = await UserCrop.find({ farmId });

    // 🔹 Calculate total used area in acres
    const usedAreaAcre = existingCrops.reduce(
      (sum, c) => sum + toAcre(c.area, c.unit),
      0
    );

    // 🔹 Check available area
    const availableAcre = farmAreaAcre - usedAreaAcre;

    if (newCropAreaAcre > availableAcre) {
      return res.status(400).json({
        success: false,
        message: `Not enough available area in this farm.
Total Area: ${farmAreaAcre.toFixed(2)} Acre
Used: ${usedAreaAcre.toFixed(2)} Acre
Available: ${availableAcre.toFixed(2)} Acre`,
      });
    }

    // 🔹 Create new UserCrop entry
    const newCrop = new UserCrop({
      userId,
      farmId,
      cropId,
      area: parseFloat(area),
      unit,
      sowing_date,
    });

    await newCrop.save();

    res.status(201).json({
      success: true,
      message: "Crop added successfully",
      data: newCrop,
    });
  } catch (error) {
    console.error("Add User Crop Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while adding crop",
    });
  }
};

// get user crop by user id
const getUserCropsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    // Fetch user crops and populate farm and crop details
    const crops = await UserCrop.find({ userId })
      .populate({
        path: "farmId",
        select: "farmName farmArea unit",
      })
      .populate({
        path: "cropId",
        select: "crop_name image",
      })
      .sort({ createdAt: -1 }); // latest crops first

    return res.status(200).json({
      success: true,
      count: crops.length,
      data: crops,
    });
  } catch (error) {
    console.error("Get User Crops Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching user crops",
    });
  }
};

// update user crop by id
const updateUserCropById = async (req, res) => {
  try {
    const { id } = req.params;
    const { area, unit } = req.body;

    if (!id || !area || !unit) {
      return res.status(400).json({
        success: false,
        message: "All fields (id, area, unit) are required",
      });
    }

    // 🔍 1️⃣ Find existing crop
    const existingCrop = await UserCrop.findById(id);
    if (!existingCrop) {
      return res.status(404).json({
        success: false,
        message: "Crop not found",
      });
    }

    // 🔍 2️⃣ Get the farm linked to this crop
    const farm = await Farm.findById(existingCrop.farmId);
    if (!farm) {
      return res.status(404).json({
        success: false,
        message: "Farm not found",
      });
    }

    // 🧮 3️⃣ Conversion helper (normalize to acres)
    const toAcre = (value, fromUnit) => {
      if (!value) return 0;
      const val = parseFloat(value);
      if (isNaN(val)) return 0;
      const u = fromUnit.toLowerCase();
      if (u.includes("hec")) return val * 2.47105; // hectare → acre
      return val; // already in acre
    };

    // Convert farm total area to acres
    const farmAreaAcre = toAcre(farm.farmArea, farm.unit);

    // Convert new updated crop area to acres
    const newCropAreaAcre = toAcre(area, unit);

    // 🧾 4️⃣ Get all user crops for this farm
    const allCrops = await UserCrop.find({ farmId: existingCrop.farmId });

    // Calculate used area (excluding current crop)
    const usedAreaAcre = allCrops.reduce((sum, crop) => {
      if (crop._id.toString() !== id.toString()) {
        return sum + toAcre(crop.area, crop.unit);
      }
      return sum;
    }, 0);

    // Available area = Total - Used (excluding current crop)
    const availableAcre = farmAreaAcre - usedAreaAcre;

    // 🚫 5️⃣ Validate that new area does not exceed available
    if (newCropAreaAcre > availableAcre) {
      return res.status(400).json({
        success: false,
        message: `Not enough available area in farm "${farm.farmName}".
Total: ${farmAreaAcre.toFixed(2)} Acre
Used (other crops): ${usedAreaAcre.toFixed(2)} Acre
Available: ${availableAcre.toFixed(2)} Acre
Requested: ${newCropAreaAcre.toFixed(2)} Acre`,
      });
    }

    // ✅ 6️⃣ Proceed to update
    const updatedCrop = await UserCrop.findByIdAndUpdate(
      id,
      { area: parseFloat(area), unit },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Crop updated successfully",
      data: updatedCrop,
    });
  } catch (error) {
    console.error("❌ Update User Crop Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while updating crop",
      error: error.message,
    });
  }
};

// delete user crop by id
const deleteUserCropById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Crop ID is required",
      });
    }

    // Find and delete the crop
    const deletedCrop = await UserCrop.findByIdAndDelete(id);

    if (!deletedCrop) {
      return res.status(404).json({
        success: false,
        message: "Crop not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Crop deleted successfully",
      data: deletedCrop,
    });
  } catch (error) {
    console.error("Delete User Crop Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while deleting crop",
    });
  }
};

// Helper function to check if a number falls in a "10-19" string range
const isInRange = (daysDiff, rangeStr) => {
  if (!rangeStr) return false;
  const [start, end] = rangeStr.split("-").map((v) => parseInt(v, 10));
  return daysDiff >= start && daysDiff <= end;
};

// get user current crop
const getUserCurrentCrops = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        status: "error",
        message: "userId is required",
      });
    }
    // 1️⃣ Fetch user crops with crop & farm populated
    const userCrops = await UserCrop.find({ userId })
      .populate("cropId")
      .populate("farmId");

    if (!userCrops.length) {
      return res.status(200).json({ status: "success", crops: [] });
    }

    const today = new Date();

    // 2️⃣ Prepare response
    const cropsWithStages = userCrops
      .map((uc) => {
        if (!uc.cropId) {
          console.warn("⚠️ Skipping userCrop with missing cropId:", uc._id);
          return null;
        }

        // Safe farmId check
        const farm = uc.farmId || {};
        const crop = uc.cropId;

        const sowingDate = new Date(uc.sowing_date);
        const diffDays = Math.floor(
          (today - sowingDate) / (1000 * 60 * 60 * 24)
        );

        // 3️⃣ Map all stages with 'isCurrent'
        const stagesWithCurrentFlag = (crop.stages || []).map((stage) => ({
          stage_name: stage.stage_name,
          time_period: stage.time_period,
          description: stage.description,
          recommended_pesticides: stage.recommended_pesticides,
          time_duration: stage.time_duration,
          isCurrent: stage.time_duration
            ? isInRange(diffDays, stage.time_duration)
            : false,
        }));

        const currentStage =
          stagesWithCurrentFlag.find((s) => s.isCurrent) || null;

        return {
          userCropId: uc._id,
          cropName: crop.crop_name || "Unknown Crop",
          category: crop.category || "Unknown Category",
          image: crop.image || null,
          farmId: farm._id || null,
          farmName: farm.farmName || null,
          area: uc.area || 0,
          unit: uc.unit || "",
          sowing_date: uc.sowing_date,
          daysSinceSowing: diffDays,
          currentStage,
          stages: stagesWithCurrentFlag,
        };
      })
      .filter(Boolean);

    console.log("✅ Crops processed successfully:", cropsWithStages.length);

    return res.status(200).json({
      status: "success",
      crops: cropsWithStages,
    });
  } catch (err) {
    console.error("❌ Get User Current Crops Error:", err);
    return res.status(500).json({
      status: "error",
      message: "Server error while fetching user crops",
      error: err.message,
      stack: err.stack, // 👈 added for deeper debug
    });
  }
};

// get crops by state
const getCropsByState = async (req, res) => {
  try {
    const { state } = req.query;

    if (!state) {
      return res.status(400).json({
        status: "error",
        message: "State parameter is required",
      });
    }

    // Call external API
    const response = await axios.get(
      `http://34.173.139.249:8000/api/get-crops/?state=${encodeURIComponent(
        state
      )}`
    );

    if (!response.data) {
      return res.status(500).json({
        status: "error",
        message: "No data received from crops API",
      });
    }

    return res.json({
      status: "success",
      state: response.data.state || state,
      crops: response.data.crops || [],
    });
  } catch (err) {
    console.error("❌ Error fetching crops:", err.message || err);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch crops",
    });
  }
};

// get crop states
const getCropStages = async (req, res) => {
  try {
    const { state, crop } = req.query;

    if (!state || !crop) {
      return res.status(400).json({
        status: "error",
        message: "Both state and crop parameters are required",
      });
    }

    // Call external API
    const response = await axios.get(
      `http://34.173.139.249:8000/api/get-crop-stages/?state=${encodeURIComponent(
        state
      )}&crop=${encodeURIComponent(crop)}`
    );

    if (!response.data) {
      return res.status(500).json({
        status: "error",
        message: "No data received from crop stages API",
      });
    }

    return res.json({
      status: "success",
      state: response.data.state || state,
      crop: response.data.crop || crop,
      crop_stages: response.data.crop_stages || [],
    });
  } catch (err) {
    console.error("❌ Error fetching crop stages:", err.message || err);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch crop stages",
    });
  }
};

export {
  adminaddCrop,
  getAllCrops,
  updateCropById,
  deleteCropById,
  addUserCrop,
  getUserCropsByUserId,
  updateUserCropById,
  deleteUserCropById,
  getUserCurrentCrops,
  getCropsByState,
  getCropStages,
};
