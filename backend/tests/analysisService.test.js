const test = require("node:test");
const assert = require("node:assert/strict");
const { analyzeMeetingTranscript } = require("../src/services/analysisService");

test("analyzeMeetingTranscript returns structured JSON", async () => {
  process.env.GEMINI_MOCK_MODE = "true";
  const result = await analyzeMeetingTranscript("Discussed launch timelines and agreed to share a follow-up summary.");

  assert.equal(typeof result.meetingTitle, "string");
  assert.equal(typeof result.summary, "string");
  assert.ok(Array.isArray(result.keyPoints));
  assert.ok(Array.isArray(result.actionItems));
  assert.equal(typeof result.taskOwner, "string");
  assert.equal(typeof result.deadline, "string");
  assert.equal(typeof result.priority, "string");
});
