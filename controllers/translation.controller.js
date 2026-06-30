import { Translation } from "../models/translate.model.js";
import axios from "axios";

const SARVAM_URL = "https://api.sarvam.ai/translate";
const SARVAM_API_KEY = process.env.SARVAM_API_KEY;

const normalizeInputs = (text) =>
  Array.isArray(text)
    ? text.map((item) => (typeof item === "string" ? item.trim() : ""))
    : [typeof text === "string" ? text.trim() : ""];

const isValidTextInput = (text) => {
  if (typeof text === "string") {
    return text.trim().length > 0;
  }
  if (!Array.isArray(text) || text.length === 0) {
    return false;
  }
  return text.every(
    (item) => typeof item === "string" && item.trim().length > 0,
  );
};

const buildTranslationMap = (translations) =>
  translations.reduce((map, translation) => {
    map[translation.originalText] = translation.translatedText;
    return map;
  }, {});

const normalizeSarvamResponse = (translatedText, inputs) => {
  if (Array.isArray(translatedText)) {
    return translatedText.map((item, index) => {
      if (typeof item === "string") {
        return item.trim() || inputs[index] || "";
      }
      if (item && typeof item.text === "string") {
        return item.text.trim() || inputs[index] || "";
      }
      return inputs[index] || "";
    });
  }

  if (typeof translatedText === "string") {
    return [translatedText.trim() || inputs[0] || ""];
  }

  return inputs.map((input) => input);
};

const getTranslation = async (req, res) => {
  try {
    const { text, targetLang } = req.body;
    const isArrayInput = Array.isArray(text);

    if (!isValidTextInput(text) || !targetLang) {
      return res
        .status(400)
        .json({ error: "Text and targetLang are required" });
    }

    const texts = normalizeInputs(text);
    if (texts.some((item) => item.length === 0)) {
      return res
        .status(400)
        .json({ error: "All text items must be non-empty strings" });
    }

    if (targetLang === "en-IN" || targetLang === "en") {
      return isArrayInput
        ? res.json({ translatedTexts: texts })
        : res.json({ translatedText: texts[0] });
    }

    const existingTranslations = await Translation.find({
      originalText: { $in: texts },
      targetLanguage: targetLang,
    });
    const translationMap = buildTranslationMap(existingTranslations);
    const missingUniqueTexts = [...new Set(texts.filter((item) => !translationMap[item]))];
    let translatedTexts = texts.map((textItem) => translationMap[textItem] || null);

    if (missingUniqueTexts.length > 0) {
      const response = await axios.post(
        SARVAM_URL,
        {
          input: missingUniqueTexts,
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

      const translatedResults = normalizeSarvamResponse(
        response.data?.translated_text,
        missingUniqueTexts,
      );

      missingUniqueTexts.forEach((originalText, index) => {
        translationMap[originalText] = translatedResults[index] || originalText;
      });

      translatedTexts = texts.map((textItem) => translationMap[textItem] || textItem);

      const createDocs = missingUniqueTexts.map((originalText, index) => ({
        originalText,
        targetLanguage: targetLang,
        translatedText: translationMap[originalText],
      }));

      try {
        await Translation.insertMany(createDocs, { ordered: false });
      } catch (error) {
        if (!error.code || error.code !== 11000) {
          console.warn("DB save conflict or issue:", error.message);
        }
      }
    }

    return isArrayInput
      ? res.json({ translatedTexts })
      : res.json({ translatedText: translatedTexts[0] });
  } catch (error) {
    console.error("Translation failed:", error.message);
    return Array.isArray(req.body.text)
      ? res.json({ translatedTexts: req.body.text })
      : res.json({ translatedText: req.body.text });
  }
};

export { getTranslation };
