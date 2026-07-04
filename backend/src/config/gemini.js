require("dotenv").config();

const geminiConfig = {
  get apiKey() {
    return process.env.GEMINI_API_KEY || "";
  },
  get baseUrl() {
    return process.env.GEMINI_API_URL || "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";
  },
  get model() {
    return process.env.GEMINI_MODEL || "gemini-1.5-flash";
  },
  get mockMode() {
    return process.env.GEMINI_MOCK_MODE === "true";
  },
};

module.exports = geminiConfig;
