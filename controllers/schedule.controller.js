import { IotProduct } from "../models/iotProduct.model.js";
import { ScheduleDemo } from "../models/schedule.model.js";

// schedule demo form
const scheduleDemoForm = async (req, res) => {
  try {
    const { productId, name, email, date, time } = req.body;

    const product = await IotProduct.findById(productId);
    if (!product) {
      return res
        .status(404)
        .json({ status: "error", message: "Product not found" });
    }

    const demo = new ScheduleDemo({
      productId,
      name,
      email,
      date,
      time,
    });

    await demo.save();

    res.json({
      status: "success",
      message: "Demo scheduled successfully",
      data: demo,
    });
  } catch (err) {
    console.error("❌ Error scheduling demo:", err);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

// get all schedule
const getAllSchedules = async (req, res) => {
  try {
    // Fetch all schedules and populate product title
    const schedules = await ScheduleDemo.find()
      .populate("productId", "title") // only fetch the title field from IotProduct
      .sort({ date: 1, time: 1 }); // optional: sort by date/time

    res.json({
      status: "success",
      data: schedules.map((s) => ({
        id: s._id,
        name: s.name,
        email: s.email,
        date: s.date,
        time: s.time,
        productTitle: s.productId ? s.productId.title : "N/A",
      })),
    });
  } catch (err) {
    console.error("❌ Error fetching schedules:", err);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

// delete scheduke
const deleteSchedule = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res
        .status(400)
        .json({ status: "error", message: "Schedule ID is required" });
    }

    const schedule = await ScheduleDemo.findById(id);
    if (!schedule) {
      return res
        .status(404)
        .json({ status: "error", message: "Schedule not found" });
    }

    await ScheduleDemo.findByIdAndDelete(id);

    res.json({ status: "success", message: "Schedule deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting schedule:", err);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

export { scheduleDemoForm, getAllSchedules, deleteSchedule };
