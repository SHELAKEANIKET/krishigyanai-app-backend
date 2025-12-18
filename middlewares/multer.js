import multer from "multer";
import fs from "fs";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = "others";

    switch (file.fieldname) {
      case "images[]":
        folder = "products";
        break;

      case "categoryImage":
        folder = "categories";
        break;

      case "iotProductImage":
        folder = "iotProducts";
        break;

      case "cropImage":
        folder = "crops";
        break;

      case "postImage":
        folder = "posts";
        break;

      case "profileImage":
        folder = "profiles";
        break;

      case "diagnosisImage":
        folder = "diagnosisReports";
        break;

      default:
        folder = "others";
    }

    const uploadPath = `./public/uploads/${folder}`;

    // create folder if not exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },

  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});
