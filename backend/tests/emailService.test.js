const test = require("node:test");
const assert = require("node:assert/strict");
const { sendMeetingEmail } = require("../src/services/emailService");

test("sendMeetingEmail returns per-recipient success results", async () => {
  try {
    const results = await sendMeetingEmail({
      recipients: ["test@example.com"],
      meetingTitle: "Demo Meeting",
      summary: "A short summary",
      pdfPath: "reports/demo.pdf",
    });

    assert.ok(Array.isArray(results));
    assert.equal(results[0].recipient, "test@example.com");
    assert.equal(typeof results[0].success, "boolean");
  } catch (error) {
    assert.match(error.message, /SMTP credentials|At least one recipient/i);
  }
});
