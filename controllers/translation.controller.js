import { Translation } from "../models/translate.model.js";
import axios from "axios";

const GOOGLE_TRANSLATE_URL = "https://translation.googleapis.com/language/translate/v2";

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

const normalizeGoogleResponse = (translatedText, inputs) => {
  if (Array.isArray(translatedText)) {
    return translatedText.map((item, index) => {
      if (typeof item === "string") {
        return item.trim() || inputs[index] || "";
      }
      if (item && typeof item.translatedText === "string") {
        return item.translatedText.trim() || inputs[index] || "";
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
      const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
      if (!apiKey) {
        throw new Error("GOOGLE_TRANSLATE_API_KEY is not configured in environment variables.");
      }

      const response = await axios.post(
        `${GOOGLE_TRANSLATE_URL}?key=${apiKey}`,
        {
          q: missingUniqueTexts,
          target: targetLang,
          format: "text",
          model: "nmt",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 10000,
        },
      );

      const googleTranslations = Array.isArray(response.data?.data?.translations)
        ? response.data.data.translations.map((item) => item?.translatedText)
        : [];

      const translatedResults = normalizeGoogleResponse(
        googleTranslations,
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
