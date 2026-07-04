const { google } = require("googleapis");
const calendarConfig = require("../config/calendar");

function parseCalendarDate(rawDeadline, fallbackDate) {
  const fallback = parseCalendarDateValue(fallbackDate) || new Date().toISOString().slice(0, 10);
  if (!rawDeadline) return fallback;

  const trimmed = String(rawDeadline).trim();
  if (!trimmed) return fallback;

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }

  return fallback;
}

function parseCalendarDateValue(value) {
  if (!value) return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
    return null;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return null;
}

function normalizeDeadline(rawDeadline, fallbackDate) {
  return parseCalendarDate(rawDeadline, fallbackDate);
}

function buildEventSummary(meetingTitle, taskTitle) {
  const meeting = (meetingTitle || "Meeting").trim();
  const task = (taskTitle || "Task").trim();
  return `[${meeting}] ${task}`;
}

function buildEventDescription(task) {
  const lines = [
    `Meeting: ${task.meetingTitle || "Untitled Meeting"}`,
    `Meeting date: ${task.meetingDate || "N/A"}`,
    "",
    `Task: ${task.title || "Task"}`,
  ];

  if (task.deadline) {
    lines.push(`Deadline: ${task.deadline}`);
  }
  if (task.taskOwner) {
    lines.push(`Owner: ${task.taskOwner}`);
  }
  if (task.priority) {
    lines.push(`Priority: ${task.priority}`);
  }
  if (task.description) {
    lines.push("", "Summary:", task.description);
  }

  lines.push("", "Created by MinuteMind");
  return lines.join("\n");
}

function buildMockCalendarEvent(task) {
  const deadline = normalizeDeadline(task.deadline, task.meetingDate);
  const summary = buildEventSummary(task.meetingTitle, task.title);
  const description = buildEventDescription(task);

  return {
    title: summary,
    description,
    meetingTitle: task.meetingTitle || "",
    meetingDate: task.meetingDate || "",
    deadline,
    reminder: true,
    provider: "mock",
    eventLink: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(summary)}&dates=${deadline.replace(/-/g, "")}/${deadline.replace(/-/g, "")}&details=${encodeURIComponent(description)}`,
  };
}

function getOAuthClient() {
  const oAuth2Client = new google.auth.OAuth2(
    calendarConfig.clientId,
    calendarConfig.clientSecret,
    calendarConfig.redirectUri
  );
  oAuth2Client.setCredentials({ refresh_token: calendarConfig.refreshToken });
  return oAuth2Client;
}

async function createCalendarEvent(task) {
  if (!task || typeof task !== "object") {
    throw new Error("Task details are required");
  }

  if (calendarConfig.mockMode || !calendarConfig.clientId || !calendarConfig.clientSecret || !calendarConfig.refreshToken) {
    return buildMockCalendarEvent(task);
  }

  const deadline = normalizeDeadline(task.deadline, task.meetingDate);
  const summary = buildEventSummary(task.meetingTitle, task.title);
  const description = buildEventDescription(task);

  try {
    const auth = getOAuthClient();
    const calendar = google.calendar({ version: "v3", auth });

    const event = {
      summary,
      description,
      start: { date: deadline },
      end: { date: deadline },
      reminders: {
        useDefault: false,
        overrides: [{ method: "email", minutes: 24 * 60 }],
      },
    };

    const response = await calendar.events.insert({
      calendarId: calendarConfig.calendarId,
      requestBody: event,
    });

    return {
      title: summary,
      description,
      meetingTitle: task.meetingTitle || "",
      meetingDate: task.meetingDate || "",
      deadline,
      reminder: true,
      provider: "google",
      eventId: response.data.id,
      eventLink: response.data.htmlLink,
    };
  } catch (error) {
    throw new Error(`Calendar integration failed: ${error.message}`);
  }
}

module.exports = {
  createCalendarEvent,
  normalizeDeadline,
  buildEventSummary,
  buildEventDescription,
};
