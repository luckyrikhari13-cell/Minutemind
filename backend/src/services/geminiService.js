const fs = require("fs");
const path = require("path");
const geminiConfig = require("../config/gemini");
const { normalizeActionItems } = require("../utils/actionItems");

function getMimeType(file) {
  const ext = path.extname(file.originalname || file.path || "").toLowerCase();
  if (ext === ".wav") return "audio/wav";
  if (ext === ".m4a") return "audio/mp4";
  return "audio/mp3";
}

async function transcribeAudioWithGemini(file) {
  if (!file || !file.path) {
    throw new Error("No audio file provided");
  }

  if (geminiConfig.mockMode || !geminiConfig.apiKey) {
    return {
      transcript: "Mock transcript: This is a placeholder transcription from Gemini mock mode.",
      provider: "mock",
      filename: path.basename(file.path),
    };
  }

  try {
    const audioBuffer = fs.readFileSync(file.path);
    const base64Audio = audioBuffer.toString("base64");
    const mimeType = getMimeType(file);

    const response = await fetch(`${geminiConfig.baseUrl}?key=${geminiConfig.apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: "Transcribe this audio recording verbatim. Return only the spoken words as plain text, with no extra commentary, labels, or formatting.",
              },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Audio,
                },
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini transcription error: ${response.status} ${errorText}`);
    }

    const result = await response.json();
    const text = result?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    return {
      transcript: text.trim(),
      provider: "gemini",
      filename: path.basename(file.path),
    };
  } catch (error) {
    throw new Error(`Gemini transcription failed: ${error.message}`);
  }
}

function buildMockAnalysis(transcript) {
  return {
    meetingTitle: "Mock Meeting Analysis",
    summary: `Summary for transcript: ${transcript.slice(0, 120)}${transcript.length > 120 ? "..." : ""}`,
    keyPoints: ["Discussed project goals", "Reviewed blockers", "Planned next steps"],
    actionItems: [
      { task: "Send follow-up notes", deadline: "2026-07-10" },
      { task: "Schedule implementation review", deadline: "2026-07-15" },
    ],
    taskOwner: "Team Lead",
    deadline: "2026-07-10",
    priority: "Medium",
  };
}

async function analyzeTranscript(transcript) {
  if (!transcript || typeof transcript !== "string") {
    throw new Error("Transcript is required for analysis");
  }

  if (geminiConfig.mockMode || !geminiConfig.apiKey) {
    return buildMockAnalysis(transcript);
  }

  try {
    const response = await fetch(`${geminiConfig.baseUrl}?key=${geminiConfig.apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Analyze the following meeting transcript and return strict JSON with exactly these fields:
- meetingTitle (string): a clear title for the meeting
- summary (string): concise meeting summary
- keyPoints (array of strings)
- actionItems (array of objects, each with "task" (string) and optional "deadline" (string in YYYY-MM-DD when a specific date is mentioned for that task; omit deadline if none stated for that task))
- taskOwner (string): primary owner for follow-up tasks
- deadline (string): overall meeting deadline in YYYY-MM-DD when mentioned, otherwise a short phrase like "Next Friday" or empty string
- priority (string: "Low", "Medium", or "High")
Return only the JSON object, no markdown formatting. Transcript:\n${transcript}`,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API error: ${response.status} ${errorText}`);
    }

    const result = await response.json();
    const text = result?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());

    return {
      meetingTitle: parsed.meetingTitle || "Untitled Meeting",
      summary: parsed.summary || "",
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
      actionItems: normalizeActionItems(parsed.actionItems),
      taskOwner: parsed.taskOwner || "",
      deadline: parsed.deadline || "",
      priority: parsed.priority || "Medium",
    };
  } catch (error) {
    throw new Error(`Gemini analysis failed: ${error.message}`);
  }
}

module.exports = {
  analyzeTranscript,
  transcribeAudioWithGemini,
};