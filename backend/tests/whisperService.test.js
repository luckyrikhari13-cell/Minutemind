const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const { transcribeAudio } = require("../src/services/whisperService");

test("transcribeAudio returns a transcript for a mock whisper run", async () => {
  process.env.WHISPER_MOCK_MODE = "true";
  const tempFile = path.join(process.cwd(), "uploads", "test-audio.mp3");
  fs.mkdirSync(path.dirname(tempFile), { recursive: true });
  fs.writeFileSync(tempFile, "fake audio");

  const result = await transcribeAudio({ path: tempFile, originalname: "test-audio.mp3" });

  assert.equal(typeof result.transcript, "string");
  assert.match(result.transcript, /Mock transcript/i);
  assert.equal(result.provider, "mock");
});

test("transcribeAudio falls back to mock mode when no API key is configured", async () => {
  delete process.env.WHISPER_MOCK_MODE;
  process.env.WHISPER_API_KEY = "";
  const tempFile = path.join(process.cwd(), "uploads", "test-audio-fallback.mp3");
  fs.mkdirSync(path.dirname(tempFile), { recursive: true });
  fs.writeFileSync(tempFile, "fake audio");

  const result = await transcribeAudio({ path: tempFile, originalname: "test-audio-fallback.mp3" });

  assert.equal(typeof result.transcript, "string");
  assert.match(result.transcript, /Mock transcript/i);
  assert.equal(result.provider, "mock");
});
