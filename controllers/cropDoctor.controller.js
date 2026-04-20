import { CropDoctor } from "../models/cropDoctor.model.js";
import { uploadToS3 } from "../utils/s3Upload.js";
import { deleteFromS3 } from "../utils/s3Delete.js";

// save report
const saveReport = async (req, res) => {
  try {
    const { diagnosis } = req.body;
    const userId = req.user._id;

    if (!diagnosis) {
      return res
        .status(400)
        .json({ status: "error", message: "Diagnosis is required" });
    }

    let imagePath = null;

    // 🚀 Upload to S3
    if (req.body.image && req.body.image.startsWith("data:")) {
      try {
        const base64Data = req.body.image.split(",")[1];
        const mimeType = req.body.image.split(";")[0].split(":")[1];
        const extension = mimeType.split("/")[1];

        const buffer = Buffer.from(base64Data, "base64");
        const fileName = `cropdoctor_${Date.now()}.${extension}`;

        const mockFile = {
          buffer,
          originalname: fileName,
          mimetype: mimeType,
          size: buffer.length,
          fieldname: "diagnosisImage",
        };

        const uploaded = await uploadToS3(mockFile, userId);
        if (!uploaded.url) {
          uploaded.url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploaded.key}`;
        }
        imagePath = uploaded;
      } catch (error) {
        console.error("Base64 crop doctor image error:", error);
        return res.status(400).json({ status: "error", message: "Invalid image format" });
      }
    } else if (req.file) {
      const uploaded = await uploadToS3(req.file, userId);
      if (!uploaded.url) {
        uploaded.url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${uploaded.key}`;
      }
      imagePath = uploaded;
    }

    const newReport = await CropDoctor.create({
      userId,
      diagnosis,
      image: imagePath,
    });

    res.status(201).json({
      status: "success",
      data: newReport,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// get previous reports
const getReports = async (req, res) => {
  try {
    const { userId } = req.params;

    const history = await CropDoctor.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5);
    res.json({
      status: "success",
      data: history,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// get single report
const getReportById = async (req, res) => {
  try {
    const { reportId } = req.params;

    const report = await CropDoctor.findById(reportId);

    if (!report) {
      return res.status(404).json({
        status: "error",
        message: "Report not found",
      });
    }
    res.json({
      status: "success",
      data: report,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// delete the report
const deleteReport = async (req, res) => {
  try {
    const { reportId } = req.params;

    if (!reportId) {
      return res
        .status(400)
        .json({ status: "error", message: "Report ID is required" });
    }

    const report = await CropDoctor.findById(reportId);

    if (!report) {
      return res.status(404).json({
        status: "error",
        message: "Report not found",
      });
    }

    if (report.image?.key) {
      await deleteFromS3(report.image.key);
    }

    await CropDoctor.findByIdAndDelete(reportId);
    res.json({
      status: "success",
      message: "Report deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

export { saveReport, getReports, getReportById, deleteReport };
