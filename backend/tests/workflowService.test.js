const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { processMeetingWorkflow } = require("../src/services/workflowService");

test("processMeetingWorkflow returns transcript, analysis, pdf, emails, and calendar events", async () => {
  process.env.WHISPER_MOCK_MODE = "true";
  process.env.GEMINI_MOCK_MODE = "true";
  process.env.GOOGLE_CALENDAR_MOCK_MODE = "true";

  const tempFile = path.join(process.cwd(), "uploads", "workflow-audio.mp3");
  fs.mkdirSync(path.dirname(tempFile), { recursive: true });
  fs.writeFileSync(tempFile, "fake audio");

  const result = await processMeetingWorkflow({
    file: { path: tempFile, filename: "workflow-audio.mp3", originalname: "workflow-audio.mp3" },
    recipients: ["test@example.com"],
    meetingDate: "2026-07-02",
    participants: ["Alice", "Bob"],
    summaryOverride: "A follow-up meeting",
  });

  assert.equal(typeof result.transcript, "string");
  assert.equal(typeof result.analysis.meetingTitle, "string");
  assert.ok(result.pdfPath.endsWith(".pdf"));
  assert.ok(Array.isArray(result.emailResults));
  assert.ok(Array.isArray(result.calendarEvents));
});
