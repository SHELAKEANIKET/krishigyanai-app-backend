import multer from "multer";
import fs from "fs";
import path from "path"

//* stores the course images url file in the "./public/temp" folder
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

export const upload = multer({ storage });
