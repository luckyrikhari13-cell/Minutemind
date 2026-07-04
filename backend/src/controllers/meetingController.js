const path = require("path");
const fs = require("fs");
const { processMeetingWorkflow } = require("../services/workflowService");

const uploadMeetingAudio = async (req, res) => {
  if (!req.file) {
    const err = new Error("No audio file uploaded.");
    err.status = 400;
    throw err;
  }

  const filePath = path.resolve(req.file.path);
  if (!fs.existsSync(filePath)) {
    const err = new Error("Uploaded file was not saved successfully.");
    err.status = 500;
    throw err;
  }

  const result = await processMeetingWorkflow({
    file: req.file,
    recipients: req.body?.recipients ? req.body.recipients.split(",") : [],
    meetingDate: req.body?.meetingDate,
    participants: req.body?.participants ? req.body.participants.split(",") : [],
    summaryOverride: req.body?.summary,
  });

  console.log("Workflow result:", result);

  return res.status(200).json({
    message: "Meeting workflow completed successfully",
    ...result,
  });
};

// New: process meeting with participants provided as JSON string (validated earlier)
const processMeeting = async (req, res) => {
  // participants middleware attaches parsed participants to req.participants
  const participants = req.participants || [];

  // ensure file is present (participantsMiddleware already checks but double-guard)
  if (!req.file) {
    const err = new Error("Audio file (audio) is required");
    err.status = 400;
    throw err;
  }

  const recipients = participants
    .map((p) => p.email)
    .filter((email) => typeof email === "string" && email.trim().length > 0);

  const result = await processMeetingWorkflow({
    file: req.file,
    recipients,
    meetingDate: req.body?.meetingDate,
    participants,
    summaryOverride: req.body?.summary,
  });

  return res.status(200).json({
    success: true,
    participants,
    filename: result.filename || req.file.filename,
    message: "Meeting uploaded successfully.",
    workflow: {
      transcript: result.transcript,
      analysis: result.analysis,
      pdfPath: result.pdfPath,
      calendarEvents: result.calendarEvents,
    },
  });
};

const downloadReport = (req, res) => {
  const filename = path.basename(req.params.filename);
  if (!filename || filename.includes("..")) {
    const err = new Error("Invalid report filename.");
    err.status = 400;
    throw err;
  }

  const filePath = path.resolve(process.cwd(), "reports", filename);
  if (!fs.existsSync(filePath)) {
    const err = new Error("Report not found.");
    err.status = 404;
    throw err;
  }

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  return res.sendFile(filePath);
};

module.exports = {
  uploadMeetingAudio,
  processMeeting,
  downloadReport,
};
