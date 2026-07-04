import { resolveApiBase } from "./config";

const API_BASE = resolveApiBase(import.meta.env);

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data?.error?.message || data?.error || data?.message || `Request failed (${res.status})`;
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }
  return data;
}

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return handleResponse(res);
}

export async function processMeeting({ audio, participants, meetingDate, summary }) {
  const form = new FormData();
  form.append("audio", audio);
  form.append("participants", JSON.stringify(participants));
  if (meetingDate) form.append("meetingDate", meetingDate);
  if (summary) form.append("summary", summary);

  const res = await fetch(`${API_BASE}/meeting/process`, {
    method: "POST",
    body: form,
  });
  return handleResponse(res);
}

export function getReportFilename(pdfPath) {
  if (!pdfPath) return null;
  const parts = pdfPath.replace(/\\/g, "/").split("/");
  return parts[parts.length - 1];
}

export function getReportDownloadUrl(filename) {
  if (!filename) return null;
  return `${API_BASE}/meeting/reports/${encodeURIComponent(filename)}`;
}
