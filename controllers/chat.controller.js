import axios from "axios";
import fs from "fs"
import path from "path";
import multer from "multer";

// chatbot
const chatBot = async (req, res) => {
  try {
    const { user_id, query, language } = req.body;

    if (!user_id || !query) {
      return res.status(400).json({
        status: "error",
        message: "user_id and query are required",
      });
    }

    // Call external chatbot API
    const response = await axios.post("https://python.krishigyanai.com/api/chat", {
      user_id,
      query,
      language: language || "English", // fallback to English
    });

    // console.log("Chatbot API response:", response.data);

    return res.json({
      status: "success",
      answer: response.data.answer || null,
    });
  } catch (err) {
    console.error("❌ Error calling chatbot:", err.message || err);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

// chat voice bot
const chatVoiceBot = async (req, res) => {
  try {
    const { file, language, chunk_duration } = req.body;

    if (!file || !language) {
      return res.status(400).json({
        status: "error",
        message: "Base64 'file' and 'language' are required",
      });
    }

    // 🔹 1️⃣ Convert Base64 to temporary file
    const buffer = Buffer.from(file, "base64");
    const tempFilename = `voice_${Date.now()}.wav`;
    const tempFilePath = path.join(__dirname, "uploads", tempFilename);

    // Ensure uploads folder exists
    fs.mkdirSync(path.dirname(tempFilePath), { recursive: true });
    fs.writeFileSync(tempFilePath, buffer);

    console.log("✅ Saved temp audio file:", tempFilePath);

    // 🔹 2️⃣ Prepare payload for STT API
    const sttPayload = {
      file: file, // base64 audio
      language: language,
      chunk_duration: chunk_duration || 20.0,
    };

    // console.log("📤 Sending to STT API:", sttPayload);

    // 🔹 3️⃣ Call STT API
    const sttResponse = await axios.post(
      "https://python.krishigyanai.com/api/speech-to-text",
      sttPayload,
      { headers: { "Content-Type": "application/json" } }
    );

    const transcription = sttResponse.data?.transcription?.trim();

    // 🔹 4️⃣ Cleanup temp file
    fs.unlinkSync(tempFilePath);

    if (!transcription) {
      return res.status(400).json({
        status: "error",
        message: "No transcription returned from speech-to-text service",
      });
    }

    console.log("🎤 Transcribed:", transcription);

    // 🔹 5️⃣ Return transcription only
    return res.json({
      status: "success",
      transcription,
    });
  } catch (err) {
    console.error("❌ Voice STT Error:", err.message);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

// chat history
const chatHistory = async (req, res) => {
  try {
    const { user_id, limit = 10, skip = 0 } = req.params;

    if (!user_id) {
      return res.status(400).json({
        status: "error",
        message: "user_id is required",
      });
    }

    // Call external chat history API
    const response = await axios.get(
      `https://python.krishigyanai.com/api/chat-history/`,
      {
        params: {
          user_id,
          limit,
          skip,
        },
      }
    );

    // console.log("Chat history API response:", response.data);

    return res.json({
      status: "success",
      data: response.data, // This should contain the list of previous messages
    });
  } catch (err) {
    console.error("❌ Error fetching chat history:", err.message || err);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

// speech to text
const speechToText = async (req, res) => {
  // Configure multer for file uploads
  const upload = multer({ dest: "uploads/" });

  // Use multer to handle single file upload
  upload.single("file")(req, res, async (err) => {
    if (err)
      return res.status(500).json({ status: "error", message: err.message });
    if (!req.file)
      return res
        .status(400)
        .json({ status: "error", message: "Audio file is required" });

    try {
      const filePath = req.file.path;

      // Transcribe audio using AssemblyAI
      const params = {
        audio: fs.createReadStream(filePath),
        speech_model: "universal",
      };

      const transcript = await client.transcripts.transcribe(params);

      // console.log("Transcript text:", transcript.text);

      // Remove temporary uploaded file
      fs.unlinkSync(filePath);

      return res.json({ status: "success", text: transcript.text });
    } catch (err) {
      console.error("Error transcribing audio:", err);
      return res.status(500).json({ status: "error", message: err.message });
    }
  });
};

export { chatBot, chatVoiceBot, chatHistory, speechToText };
