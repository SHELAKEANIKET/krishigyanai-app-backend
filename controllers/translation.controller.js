import { Translation } from "../models/translate.model.js";

const getTranslation = async (req, res) => {
  try {
    const { text, lang } = req.query;

    // console.log("req.query", req.query);

    if (!text || !lang) {
      return res.status(400).json({
        status: "error",
        message: "Both 'text' and 'lang' query parameters are required",
      });
    }

    // Step 1️⃣ - Find existing translation in DB
    let existing = await Translation.findOne({ text });

    // Step 2️⃣ - If translation exists for the requested language → return from DB
    if (existing && existing.translations && existing.translations[lang]) {
      return res.status(200).json({
        status: "success",
        source: "db",
        translation: existing.translations[lang],
      });
    }

    // Step 3️⃣ - If not found → use Google Translate API
    const apiUrl = `https://translation.googleapis.com/language/translate/v2?key=${GOOGLE_API_KEY}`;
    const response = await axios.post(apiUrl, {
      q: text,
      target: lang,
      source: "en",
    });

    const translatedText = response.data.data.translations[0].translatedText;

    // Step 4️⃣ - Store/Update in MongoDB
    if (existing) {
      existing.translations[lang] = translatedText;
      existing.autoTranslated = true;
      existing.lastUpdated = new Date();
      await existing.save();
    } else {
      existing = await Translation.create({
        text,
        translations: { en: text, [lang]: translatedText },
        autoTranslated: true,
      });
    }

    // Step 5️⃣ - Return translation to frontend
    return res.status(200).json({
      status: "success",
      source: "google",
      translation: translatedText,
    });
  } catch (err) {
    console.error("Get Translation Error:", err.message);
    return res.status(500).json({
      status: "error",
      message: "Server error while fetching translation",
      error: err.message,
    });
  }
};

export { getTranslation };
