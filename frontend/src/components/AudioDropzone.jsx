import { useRef, useState } from "react";
import ParticipantInput from "./ParticipantInput";
import "./AudioDropzone.css";

const ACCEPTED = [".mp3", ".wav", ".m4a"];
const MAX_SIZE_MB = 50;

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AudioDropzone({ file, onFileChange, error }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function validate(f) {
    const ext = "." + f.name.split(".").pop().toLowerCase();
    if (!ACCEPTED.includes(ext)) {
      return `Unsupported format. Use ${ACCEPTED.join(", ")}`;
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      return `File too large. Maximum size is ${MAX_SIZE_MB}MB.`;
    }
    return null;
  }

  function handleFile(f) {
    if (!f) return;
    const err = validate(f);
    if (err) {
      onFileChange(null, err);
      return;
    }
    onFileChange(f, null);
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    handleFile(f);
  }

  return (
    <div className="audio-dropzone-wrap">
      <div
        className={`audio-dropzone ${dragging ? "audio-dropzone--dragging" : ""} ${file ? "audio-dropzone--has-file" : ""} ${error ? "audio-dropzone--error" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          hidden
          onChange={(e) => handleFile(e.target.files[0])}
        />

        {file ? (
          <div className="audio-dropzone-file">
            <div className="audio-dropzone-icon audio-dropzone-icon--file">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 18V5l12-2v13"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </div>
            <div className="audio-dropzone-meta">
              <span className="audio-dropzone-filename">{file.name}</span>
              <span className="audio-dropzone-size">{formatSize(file.size)}</span>
            </div>
            <button
              type="button"
              className="btn-ghost"
              onClick={(e) => {
                e.stopPropagation();
                onFileChange(null, null);
              }}
            >
              Remove
            </button>
          </div>
        ) : (
          <>
            <div className="audio-dropzone-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="audio-dropzone-label">
              Drop your meeting audio here, or <span>browse files</span>
            </p>
            <p className="audio-dropzone-hint">MP3, WAV, or M4A — up to 50 MB</p>
          </>
        )}
      </div>
      {error && <p className="audio-dropzone-error">{error}</p>}
    </div>
  );
}
