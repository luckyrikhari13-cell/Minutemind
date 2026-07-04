const fs = require("fs");
const path = require("path");
const whisperConfig = require("../config/whisper");
const { transcribeAudioWithGemini } = require("./geminiService");

function buildMockResult(file) {
  return {
    transcript: "Mock transcript: This is a placeholder transcription from Whisper mock mode.",
    provider: "mock",
    filename: path.basename(file.path),
  };
}

async function transcribeAudio(file) {
  if (!file || !file.path) {
    throw new Error("No audio file provided");
  }

  if (whisperConfig.provider === "gemini") {
    return transcribeAudioWithGemini(file);
  }

  if (whisperConfig.mockMode || !whisperConfig.apiKey) {
    return buildMockResult(file);
  }

  try {
    const formData = new FormData();
    const audioBuffer = fs.readFileSync(file.path);
    const audioBlob = new Blob([audioBuffer]);
    formData.append("file", audioBlob, file.originalname || "audio.wav");
    formData.append("model", whisperConfig.model);

    const response = await fetch(whisperConfig.baseUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${whisperConfig.apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Whisper API error: ${response.status} ${errorText}`);
    }

    const result = await response.json();
    return {
      transcript: result.text || "",
      provider: "whisper",
      filename: path.basename(file.path),
    };
  } catch (error) {
    throw new Error(`Whisper transcription failed: ${error.message}`);
  }
}

module.exports = {
  transcribeAudio,
};