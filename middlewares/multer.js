import multer from "multer";
import fs from "fs";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const folder =
      file.fieldname === "productImage"
        ? "products"
        : file.fieldname === "categoryImage"
        ? "categories"
        : file.fieldname === "iotProductImage"
        ? "iotProducts"
        : file.fieldname === "cropImage"
        ? "crops"
        : file.fieldname === "postImage"
        ? "posts"
        : file.fieldname === "profileImage"
        ? "profiles"
        : "others";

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
    fileSize: 10 * 1024 * 1024,
  },
});
