const Table = require("cli-table3");
const { transcribeAudio } = require("./whisperService");
const { analyzeMeetingTranscript } = require("./analysisService");
const { buildProfessionalPdf } = require("./pdfService");
const { sendMeetingEmail } = require("./emailService");
const { createCalendarEvent } = require("./calendarService");
const { normalizeActionItems } = require("../utils/actionItems");

async function processMeetingWorkflow({ file, recipients, meetingDate, participants, summaryOverride }) {
  if (!file || !file.path) {
    throw new Error("Audio file is required");
  }

  const startedAt = Date.now();

  try {
    console.log("Uploading audio...");
    console.log("Uploaded");

    console.log("Transcribing audio...");
    const transcription = await transcribeAudio(file);
    console.log("Transcription done");

    console.log("Analyzing transcript...");
    const analysis = await analyzeMeetingTranscript(transcription.transcript);
    console.log("Analysis done");

    console.log("Generating PDF report...");
    const reportData = {
      meetingTitle: analysis.meetingTitle,
      meetingDate: meetingDate || new Date().toISOString().slice(0, 10),
      participants: Array.isArray(participants) ? participants : [],
      summary: summaryOverride || analysis.summary,
      keyPoints: analysis.keyPoints,
      actionItems: normalizeActionItems(analysis.actionItems),
      deadlines: [],
    };

    const actionItems = reportData.actionItems;
    const deadlineSet = new Set();
    for (const item of actionItems) {
      if (item.deadline) deadlineSet.add(item.deadline);
    }
    if (analysis.deadline) deadlineSet.add(analysis.deadline);
    reportData.deadlines = [...deadlineSet];
    const pdfPath = await buildProfessionalPdf(reportData);
    console.log("PDF generated:", pdfPath);

    console.log("Sending emails...");
    let emailResults = [];
    if (recipients && recipients.length > 0) {
      try {
        emailResults = await sendMeetingEmail({
          recipients,
          meetingTitle: reportData.meetingTitle,
          summary: reportData.summary,
          pdfPath,
        });
      } catch (error) {
        emailResults = [{ success: false, error: error.message }];
      }
    }
    console.log("Emails done");

    console.log("Creating calendar events...");
    const calendarEvents = [];
    for (const actionItem of actionItems) {
      const event = await createCalendarEvent({
        title: actionItem.task,
        meetingTitle: analysis.meetingTitle,
        meetingDate: reportData.meetingDate,
        description: reportData.summary,
        taskOwner: analysis.taskOwner,
        priority: analysis.priority,
        deadline: actionItem.deadline || analysis.deadline || reportData.meetingDate,
      });
      calendarEvents.push(event);
    }
    console.log("Calendar events done");

    const elapsedSeconds = ((Date.now() - startedAt) / 1000).toFixed(2);
    const summaryTable = new Table({ head: ["Item", "Value"] });
    summaryTable.push(
      ["Meeting Title", reportData.meetingTitle],
      ["Transcript", transcription.transcript.slice(0, 80) + (transcription.transcript.length > 80 ? "..." : "")],
      ["PDF", pdfPath],
      ["Emails", emailResults.length],
      ["Calendar Events", calendarEvents.length],
      ["Total Time", `${elapsedSeconds} sec`],
    );

    console.log("");
    console.log("=== Workflow Finished ===");
    console.log(summaryTable.toString());

    return {
      filename: file.filename,
      transcript: transcription.transcript,
      analysis,
      pdfPath,
      emailResults,
      calendarEvents,
      totalTimeSeconds: elapsedSeconds,
    };
  } catch (error) {
    console.error("Workflow failed:", error.message);
    throw error;
  }
}

module.exports = {
  processMeetingWorkflow,
};
