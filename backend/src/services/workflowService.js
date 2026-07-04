const chalk = require("chalk").default;
const ora = require("ora").default;
const boxen = require("boxen").default;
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
  const steps = [
    { label: "Uploading", message: "Uploading audio..." },
    { label: "Transcribing", message: "Transcribing audio..." },
    { label: "Analyzing", message: "Analyzing transcript..." },
    { label: "Generating PDF", message: "Generating PDF report..." },
    { label: "Sending Emails", message: "Sending emails..." },
    { label: "Creating Calendar", message: "Creating calendar events..." },
  ];

  const spinner = ora({ text: steps[0].message, color: "cyan" }).start();

  try {
    spinner.text = steps[0].message;
    spinner.succeed(`${steps[0].label}...`);
    console.log(chalk.green("✔ Uploaded"));

    spinner.text = steps[1].message;
    const transcription = await transcribeAudio(file);
    spinner.succeed(`${steps[1].label}...`);
    console.log(chalk.green("✔ Done"));

    spinner.text = steps[2].message;
    const analysis = await analyzeMeetingTranscript(transcription.transcript);
    spinner.succeed(`${steps[2].label}...`);
    console.log(chalk.green("✔ Done"));

    spinner.text = steps[3].message;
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
    spinner.succeed(`${steps[3].label}...`);
    console.log(chalk.green("✔ Done"));

    spinner.text = steps[4].message;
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
    spinner.succeed(`${steps[4].label}...`);
    console.log(chalk.green("✔ Done"));

    spinner.text = steps[5].message;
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
    spinner.succeed(`${steps[5].label}...`);
    console.log(chalk.green("✔ Done"));

    const elapsedSeconds = ((Date.now() - startedAt) / 1000).toFixed(2);
    const summaryTable = new Table({ head: [chalk.cyan("Item"), chalk.cyan("Value")] });
    summaryTable.push(
      ["Meeting Title", reportData.meetingTitle],
      ["Transcript", transcription.transcript.slice(0, 80) + (transcription.transcript.length > 80 ? "..." : "")],
      ["PDF", pdfPath],
      ["Emails", emailResults.length],
      ["Calendar Events", calendarEvents.length],
      ["Total Time", `${elapsedSeconds} sec`],
    );

    console.log("");
    console.log(boxen(chalk.green("Workflow Finished"), { padding: 1, borderColor: "green" }));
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
    spinner.fail("Workflow failed");
    throw error;
  }
}

module.exports = {
  processMeetingWorkflow,
};
