import { useState } from "react";
import AudioDropzone from "./AudioDropzone";
import ParticipantInput from "./ParticipantInput";

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function UploadForm({ onSubmit }) {
  const [audio, setAudio] = useState(null);
  const [audioError, setAudioError] = useState(null);
  const [participants, setParticipants] = useState([{ name: "", email: "" }]);
  const [meetingDate, setMeetingDate] = useState(todayISO());
  const [summary, setSummary] = useState("");
  const [formError, setFormError] = useState(null);

  function handleAudioChange(file, err) {
    setAudio(file);
    setAudioError(err);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);

    if (!audio) {
      setFormError("Please upload a meeting audio file.");
      return;
    }

    const validParticipants = participants.filter(
      (p) => p.name.trim() && p.email.trim()
    );

    if (validParticipants.length === 0) {
      setFormError("Add at least one participant with a name and email.");
      return;
    }

    for (const p of validParticipants) {
      if (!isValidEmail(p.email.trim())) {
        setFormError(`Invalid email address: ${p.email}`);
        return;
      }
    }

    onSubmit({
      audio,
      participants: validParticipants.map((p) => ({
        name: p.name.trim(),
        email: p.email.trim(),
      })),
      meetingDate: meetingDate || undefined,
      summary: summary.trim() || undefined,
    });
  }

  return (
    <form className="card fade-in" onSubmit={handleSubmit}>
      <h2 className="card-title">Upload Meeting</h2>

      <AudioDropzone file={audio} onFileChange={handleAudioChange} error={audioError} />

      <div className="form-group" style={{ marginTop: "1.5rem" }}>
        <label>Participants</label>
        <ParticipantInput participants={participants} onChange={setParticipants} />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="meetingDate">Meeting date</label>
          <input
            id="meetingDate"
            type="date"
            value={meetingDate}
            onChange={(e) => setMeetingDate(e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="summary">
          Summary override <span style={{ color: "var(--text-dim)" }}>(optional)</span>
        </label>
        <textarea
          id="summary"
          placeholder="Override the AI-generated summary if needed…"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
      </div>

      {formError && <div className="error-banner" style={{ marginTop: "1rem" }}>{formError}</div>}

      <button type="submit" className="btn btn-primary" style={{ marginTop: "1.5rem" }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Process Meeting
      </button>
    </form>
  );
}
