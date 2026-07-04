const { analyzeTranscript } = require("./geminiService");

async function analyzeMeetingTranscript(transcript) {
  if (!transcript || typeof transcript !== "string") {
    throw new Error("Transcript is required for analysis");
  }

  return analyzeTranscript(transcript);
}

module.exports = {
  analyzeMeetingTranscript,
};
