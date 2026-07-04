require("dotenv").config();

const whisperConfig = {
  get apiKey() {
    return process.env.WHISPER_API_KEY || "";
  },
  get baseUrl() {
    return process.env.WHISPER_API_URL || "https://api.openai.com/v1/audio/transcriptions";
  },
  get model() {
    return process.env.WHISPER_MODEL || "whisper-1";
  },
  get mockMode() {
    return process.env.WHISPER_MOCK_MODE === "true";
  },
  get provider() {
    return process.env.TRANSCRIPTION_PROVIDER || "whisper";
  },
};

module.exports = whisperConfig;