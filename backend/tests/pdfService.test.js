const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { buildProfessionalPdf } = require("../src/services/pdfService");

test("buildProfessionalPdf writes a PDF file to reports and returns a path", () => {
  const reportData = {
    meetingTitle: "Sprint Planning",
    meetingDate: "2026-07-02",
    participants: ["Alice", "Bob"],
    summary: "Discussed launch goals.",
    keyPoints: ["Reviewed milestones", "Assigned work"],
    actionItems: ["Prepare deck"],
    deadlines: ["Submit by Friday"],
  };

  const filePath = buildProfessionalPdf(reportData);
  const exists = fs.existsSync(filePath);

  assert.equal(exists, true);
  assert.ok(filePath.endsWith(".pdf"));
  assert.ok(path.dirname(filePath).endsWith(path.join("reports")) || path.basename(path.dirname(filePath)) === "reports");
});
