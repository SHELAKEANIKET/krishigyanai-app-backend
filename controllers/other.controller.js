import multer from "multer";
import path from "path";
import fs from "fs";
import FormData from "form-data";
import axios from "axios";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const HF_BASE_URL = process.env.HF_URL;

const fertilizerCalculator = async (req, res) => {
  try {
    // Ensure req.body exists
    const body = req.body || {};

    console.log("Received request body:", body); // Log incoming payload

    // Destructure inputs from body
    const {
      state,
      crop,
      crop_stage,
      area,
      area_unit,
      soil_N,
      soil_P,
      soil_K,
      soil_unit,
    } = body;

    // Validate required fields
    if (
      !state ||
      !crop ||
      !crop_stage ||
      area === undefined ||
      !area_unit ||
      soil_N === undefined ||
      soil_P === undefined ||
      soil_K === undefined ||
      !soil_unit
    ) {
      return res.status(400).json({
        status: "error",
        message: "All input fields are required",
      });
    }

    // Prepare payload for external API
    const payload = {
      state,
      crop,
      crop_stage,
      area,
      area_unit,
      soil_N,
      soil_P,
      soil_K,
      soil_unit,
    };

    console.log("Sending payload to external API:", payload);

    // Call external fertilizer calculator API
    const response = await axios.post(
      "http://34.173.139.249:8000/api/fertilizer-calculator",
      payload
    );

    if (!response.data) {
      return res.status(500).json({
        status: "error",
        message: "No data received from fertilizer calculator API",
      });
    }

    console.log("Received response from external API:", response.data);

    // Return successful response
    return res.json({
      status: "success",
      data: response.data,
    });
  } catch (err) {
    console.error("❌ Error in fertilizer calculator:", err.message || err);
    return res.status(500).json({
      status: "error",
      message: "Failed to calculate fertilizer recommendations",
    });
  }
};

// detect fruits
const detectFruits = async (req, res) => {
  try {
    const storage = multer.diskStorage({
      destination: (req, file, cb) => cb(null, "uploads/"),
      filename: (req, file, cb) =>
        cb(null, Date.now() + path.extname(file.originalname)),
    });

    const upload = multer({ storage }).array("images");

    upload(req, res, async (err) => {
      if (err)
        return res.status(400).json({ status: "error", message: err.message });

      if (!req.files || req.files.length === 0) {
        return res
          .status(400)
          .json({ status: "error", message: "No images uploaded" });
      }

      // ----- FIX: use form-data package -----
      const form = new FormData();
      req.files.forEach((file) => {
        form.append(
          "images",
          fs.createReadStream(file.path),
          file.originalname
        );
      });

      const response = await axios.post(`${HF_BASE_URL}/detect`, form, {
        headers: form.getHeaders(),
        maxBodyLength: Infinity,
      });

      req.files.forEach((file) => fs.unlinkSync(file.path));

      res.json({
        status: "success",
        message: response.data.message,
        summary: response.data.summary || [],
        total_counts: response.data.total_counts || {},
        zip_download_url: response.data.zip_download_url || null,
      });
    });
  } catch (err) {
    console.error("Error:", err);
    res
      .status(500)
      .json({ status: "error", message: "Failed to detect fruits" });
  }
};

// get image type
const getImageType = async (req, res) => {
  const storage = multer.memoryStorage();
  const upload = multer({ storage }).single("image"); // ✅ field name is now 'image'

  upload(req, res, async function (err) {
    if (err) {
      return res.status(400).json({ status: "error", message: err.message });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ status: "error", message: "No image uploaded" });
    }

    try {
      const form = new FormData();
      form.append("file", req.file.buffer, req.file.originalname); // external API expects 'file'

      const response = await axios.post(
        "http://34.173.139.249:5001/get_image_type",
        form,
        {
          headers: form.getHeaders(),
          maxBodyLength: Infinity,
        }
      );

      return res.json({
        status: "success",
        image_type: response.data.Image_Type || null,
      });
    } catch (apiErr) {
      console.error("❌ External API error:", apiErr.message || apiErr);
      return res.status(500).json({
        status: "error",
        message: "Failed to get image type from external API",
      });
    }
  });
};

// predict dieseases
const predictdis = async (req, res) => {
  const storage = multer.memoryStorage();
  const upload = multer({ storage }).single("image"); // ✅ field name is 'image'

  upload(req, res, async function (err) {
    if (err) {
      return res.status(400).json({ status: "error", message: err.message });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ status: "error", message: "No image uploaded" });
    }

    try {
      const form = new FormData();
      form.append("file", req.file.buffer, req.file.originalname); // external API expects 'file'

      const response = await axios.post(
        "http://34.173.139.249:5001/predict_dis",
        form,
        {
          headers: form.getHeaders(),
          maxBodyLength: Infinity,
        }
      );

      // ✅ Return full response data
      return res.json({
        status: "success",
        data: response.data,
      });
    } catch (apiErr) {
      console.error("❌ External API error:", apiErr.message || apiErr);
      return res.status(500).json({
        status: "error",
        message: "Failed to get response from external API",
      });
    }
  });
};

// get leaf list
const getLeafList = async (req, res) => {
  try {
    // Call external API directly
    const response = await axios.get(
      "http://34.173.139.249:5001/get_leaf_list"
    );

    return res.json({
      status: "success",
      leaf_list: response.data || [],
    });
  } catch (err) {
    console.error("❌ External API error:", err.message || err);
    return res.status(500).json({
      status: "error",
      message: "Failed to get leaf list from external API",
    });
  }
};

// get fruit list
const getFruitList = async (req, res) => {
  try {
    // Call external API directly
    const response = await axios.get(
      "http://34.173.139.249:5001/get_fruit_list"
    );

    return res.json({
      status: "success",
      fruit_list: response.data || [],
    });
  } catch (err) {
    console.error("❌ External API error:", err.message || err);
    return res.status(500).json({
      status: "error",
      message: "Failed to get fruit list from external API",
    });
  }
};

// get news list
const getNewsList = async (req, res) => {
  try {
    const { page = 1 } = req.body; // default to page 1 if not provided

    // POST request to external API
    const response = await axios.post(
      "http://34.173.139.249:5050/api/get-news",
      { page }
    );

    return res.json({
      status: "success",
      message: response.data.message || "News fetched successfully",
      news_data: response.data.news_data || [],
    });
  } catch (err) {
    console.error("❌ External API error:", err.message || err);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch news from external API",
    });
  }
};

// predict leaf
const predictLeaf = async (req, res) => {
  const upload = multer({ storage: multer.memoryStorage() });

  // handle single file upload
  upload.single("file")(req, res, async (err) => {
    if (err) {
      console.error("❌ Multer error:", err);
      return res.status(500).json({
        status: "error",
        message: "File upload failed",
      });
    }

    try {
      const { leaf_type } = req.body;
      const file = req.file;

      console.log("Received leaf_type:", leaf_type);
      console.log("Received file info:", {
        originalname: file?.originalname,
        mimetype: file?.mimetype,
        size: file?.size,
      });

      if (!leaf_type || !file) {
        return res.status(400).json({
          status: "error",
          message: "leaf_type and file are required",
        });
      }

      // Prepare form data for external API
      const formData = new FormData();
      formData.append("leaf_type", leaf_type);
      formData.append("file", file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      // Send request to external prediction API using Axios
      const response = await axios.post(
        "http://34.173.139.249:5001/predict",
        formData,
        {
          headers: formData.getHeaders(),
        }
      );

      // console.log("Prediction API response:", response.data);

      res.json({
        status: "success",
        prediction: response.data,
      });
    } catch (err) {
      console.error("❌ Error predicting leaf:", err.message || err);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  });
};

// predict fruit
const predictFruit = async (req, res) => {
  const upload = multer({ storage: multer.memoryStorage() });

  // handle single file upload
  upload.single("file")(req, res, async (err) => {
    if (err) {
      console.error("❌ Multer error:", err);
      return res.status(500).json({
        status: "error",
        message: "File upload failed",
      });
    }

    try {
      const { fruit_type } = req.body; // ✅ use fruit_type now
      const file = req.file;

      console.log("Received fruit_type:", fruit_type);
      console.log("Received file info:", {
        originalname: file?.originalname,
        mimetype: file?.mimetype,
        size: file?.size,
      });

      if (!fruit_type || !file) {
        return res.status(400).json({
          status: "error",
          message: "fruit_type and file are required",
        });
      }

      // Prepare form data for external API
      const formData = new FormData();
      formData.append("fruit_type", fruit_type);
      formData.append("file", file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      // Send request to external prediction API using Axios
      const response = await axios.post(
        "http://34.173.139.249:5001/predict_fruit_des",
        formData,
        {
          headers: formData.getHeaders(),
        }
      );

      console.log("✅ Prediction API response:", response.data);

      res.json({
        status: "success",
        prediction: response.data,
      });
    } catch (err) {
      console.error("❌ Error predicting fruit:", err.message || err);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  });
};

// get units
const getUnits = async (req, res) => {
  try {
    // Call external API to get units
    const response = await axios.get(
      "http://34.173.139.249:8000/api/get-units"
    );

    if (!response.data) {
      return res.status(500).json({
        status: "error",
        message: "No data received from units API",
      });
    }

    return res.json({
      status: "success",
      area_units: response.data.area_units || [],
      soil_nutrient_units: response.data.soil_nutrient_units || [],
    });
  } catch (err) {
    console.error("❌ Error fetching units:", err.message || err);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch units",
    });
  }
};

//Agri News
const getAgricultureNews = async (req, res) => {
  const API_KEY = process.env.AGRI_NEWS_API_KEY;
  const query = encodeURIComponent(
    "agri OR agriculture OR farming OR farmer OR crop OR agritech OR agricultural OR fertilizers"
  );
  try {
    const url = `https://newsdata.io/api/1/news?apikey=${API_KEY}&country=in&language=hi&q=${query}`;
    const response = await axios.get(url);
    res.json({
      status: "success",
      count: response.data.results.length,
      shops: response.data.results,
    });
    // console.log(response.data.results);
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
};

//Near-By-Shops
const getNearbyAgriShops = async (req, res) => {
  try {
    const { latitude, longitude, radius } = req.query;
    const API_KEY = process.env.GOOGLE_API_KEY;
    const searchRadius = radius ? radius : 5000; // default = 5km
    const keywords = [
      "fertilizer",
      "seed",
      "pesticide",
      "agro",
      "agriculture",
      "krishi kendra",
      "krushi kendra",
      "farm supply",
      "tractor",
    ].join(" ");
    // Search agriculture related stores
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=${searchRadius}&keyword=${encodeURIComponent(
      keywords
    )}&key=${API_KEY}`;
    const response = await axios.get(url.replace(/\s+/g, ""));
    res.json({
      status: "success",
      count: response.data.results.length,
      shops: response.data.results,
    });
  } catch (error) {
    res.status(500).json({ status: "error", error: error.message });
  }
};

// get the current weather
const getCurrentWeather = async (req, res) => {
  try {
    const API_KEY = process.env.GOOGLE_API_KEY;
    const { latitude, longitude } = req.params;

    // 1️⃣ Weather API
    const weatherUrl =
      `https://weather.googleapis.com/v1/currentConditions:lookup` +
      `?key=${API_KEY}&location.latitude=${latitude}&location.longitude=${longitude}`;

    const weatherForecastResponse = await axios.get(weatherUrl);

    // 2️⃣ Reverse Geocoding API
    const geoUrl =
      `https://maps.googleapis.com/maps/api/geocode/json` +
      `?latlng=${latitude},${longitude}&key=${API_KEY}`;

    const geoResponse = await axios.get(geoUrl);

    const components = geoResponse.data.results[0]?.address_components || [];

    let area = null;
    let city = null;
    let state = null;

    components.forEach((c) => {
      if (
        c.types.includes("sublocality_level_1") ||
        c.types.includes("sublocality") ||
        c.types.includes("neighborhood")
      ) {
        area = area || c.long_name;
      }

      if (c.types.includes("locality")) city = c.long_name;

      if (c.types.includes("administrative_area_level_1")) state = c.long_name;
    });

    res.status(200).json({
      status: "success",
      location: {
        area,
        city,
        state,
        latitude,
        longitude,
      },
      weather: weatherForecastResponse.data,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.response?.data || error.message,
    });
  }
};

// get the 5-days weather forecast
const getWeatherForecast = async (req, res) => {
  try {
    const API_KEY = process.env.GOOGLE_API_KEY;
    const { latitude, longitude } = req.params;

    // 1️⃣ Weather API
    const weatherUrl =
      `https://weather.googleapis.com/v1/forecast/days:lookup` +
      `?key=${API_KEY}&location.latitude=${latitude}&location.longitude=${longitude}&days=5`;

    const weatherForecastResponse = await axios.get(weatherUrl);

    // 2️⃣ Reverse Geocoding API
    const geoUrl =
      `https://maps.googleapis.com/maps/api/geocode/json` +
      `?latlng=${latitude},${longitude}&key=${API_KEY}`;

    const geoResponse = await axios.get(geoUrl);

    const components = geoResponse.data.results[0]?.address_components || [];

    let area = null;
    let city = null;
    let state = null;

    components.forEach((c) => {
      if (
        c.types.includes("sublocality") ||
        c.types.includes("sublocality_level_1") ||
        c.types.includes("neighborhood")
      ) {
        area = area || c.long_name;
      }

      if (c.types.includes("locality")) city = c.long_name;

      if (c.types.includes("administrative_area_level_1")) state = c.long_name;
    });

    res.status(200).json({
      status: "success",
      location: {
        area,
        city,
        state,
        latitude,
        longitude,
      },
      weather: weatherForecastResponse.data,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.response?.data || error.message,
    });
  }
};

// send email
const sendEmail = async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: "Missing fields" });
  }

  try {
    await transporter.sendMail({
      from: `KrishigyanAI" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: "Query From KrishiGyanAI App",
      replyTo: email,
      html: ` 
        <h3>New Message</h3> 
        <p><strong>Name:</strong> ${name}</p> 
        <p><strong>Email:</strong> ${email}</p> 
        <p><strong>Message:</strong></p> 
        <p>${message}</p>
      `,
    });

    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Email failed" });
  }
};

export {
  fertilizerCalculator,
  detectFruits,
  getImageType,
  predictdis,
  getLeafList,
  getFruitList,
  getNewsList,
  predictLeaf,
  predictFruit,
  getUnits,
  getAgricultureNews,
  getNearbyAgriShops,
  getCurrentWeather,
  getWeatherForecast,
  sendEmail,
};
