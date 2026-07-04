const path = require("path");
const nodemailer = require("nodemailer");
const mailConfig = require("../config/mail");

async function sendMeetingEmail({ recipients, meetingTitle, summary, pdfPath }) {
  if (!Array.isArray(recipients) || recipients.length === 0) {
    throw new Error("At least one recipient is required");
  }

  if (!mailConfig.user || !mailConfig.pass) {
    throw new Error("SMTP credentials are not configured");
  }

  const transporter = nodemailer.createTransport({
    host: mailConfig.host,
    port: mailConfig.port,
    secure: mailConfig.secure,
    auth: {
      user: mailConfig.user,
      pass: mailConfig.pass,
    },
  });

  const results = [];

  for (const recipient of recipients) {
    try {
      await transporter.sendMail({
        from: mailConfig.from,
        to: recipient,
        subject: `MinuteMind: ${meetingTitle || "Meeting Report"}`,
        text: `Meeting Title: ${meetingTitle || "Untitled Meeting"}\n\nSummary:\n${summary || "No summary provided."}`,
        attachments: pdfPath
          ? [
              {
                filename: path.basename(pdfPath),
                path: pdfPath,
              },
            ]
          : [],
      });

      results.push({ recipient, success: true });
    } catch (error) {
      results.push({ recipient, success: false, error: error.message });
    }
  }

  return results;
}

module.exports = {
  sendMeetingEmail,
};
