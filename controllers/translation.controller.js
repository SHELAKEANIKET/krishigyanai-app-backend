import { Translation } from "../models/translate.model.js";
import axios from "axios";

const SARVAM_URL = "https://api.sarvam.ai/translate";
const SARVAM_API_KEY = process.env.SARVAM_API_KEY;

const getTranslation = async (req, res) => {
  try {
    const { text, targetLang } = req.body;

    if (!text || !targetLang) {
      return res
        .status(400)
        .json({ error: "Text and targetLang are required" });
    }

    const cleanText = text.trim();
    if (targetLang === "en-IN" || targetLang === "en") {
      return res.json({ translatedText: cleanText });
    }

    const existingTranslation = await Translation.findOne({
      originalText: cleanText,
      targetLanguage: targetLang,
    });

    if (existingTranslation) {
      return res.json({ translatedText: existingTranslation.translatedText });
    }

    const response = await axios.post(
      SARVAM_URL,
      {
        input: cleanText,
        source_language_code: "en-IN",
        target_language_code: targetLang,
        speaker_gender: "Female",
        mode: "formal",
        model: "sarvam-translate:v1",
        enable_preprocessing: false,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": SARVAM_API_KEY,
        },
        timeout: 8000,
      },
    );
    const translatedResult =
      response.data?.translated_text?.trim() || cleanText;

    try {
      await Translation.create({
        originalText: cleanText,
        targetLanguage: targetLang,
        translatedText: translatedResult,
      });
    } catch (error) {
      console.warn("DB save conflict or issue:", error.message);
    }
    return res.json({ translatedText: translatedResult });
  } catch (error) {
    console.error("Translation failed:", error.message);
    return res.json({ translatedText: req.body.text });
  }
};

export { getTranslation };
