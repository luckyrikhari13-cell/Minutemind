import { getReportDownloadUrl, getReportFilename } from "../api/client";
import "./ResultsView.css";

function PriorityBadge({ priority }) {
  const level = (priority || "medium").toLowerCase();
  return (
    <span className={`priority-badge priority-${level}`}>
      {priority || "Medium"}
    </span>
  );
}

function formatActionItem(item) {
  if (typeof item === "string") return item;
  if (!item?.task) return "";
  return item.deadline ? `${item.task} (Due: ${item.deadline})` : item.task;
}

export default function ResultsView({ result, onReset }) {
  const { workflow, participants, filename } = result;
  const analysis = workflow?.analysis || {};
  const calendarEvents = workflow?.calendarEvents || [];
  const pdfFilename = getReportFilename(workflow?.pdfPath);
  const pdfUrl = getReportDownloadUrl(pdfFilename);

  return (
    <div className="results fade-in">
      <div className="results-header card">
        <div className="results-header-top">
          <div>
            <p className="results-success">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M8 12l3 3 5-6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Meeting processed successfully
            </p>
            <h2 className="results-title">{analysis.meetingTitle || "Meeting Report"}</h2>
            <p className="results-filename">{filename}</p>
          </div>
          <div className="results-actions">
            {pdfUrl && (
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Download PDF
              </a>
            )}
            <button type="button" className="btn btn-secondary" onClick={onReset}>
              Process another
            </button>
          </div>
        </div>

        <div className="results-meta">
          {analysis.taskOwner && (
            <div className="results-meta-item">
              <span className="results-meta-label">Task owner</span>
              <span>{analysis.taskOwner}</span>
            </div>
          )}
          {analysis.deadline && (
            <div className="results-meta-item">
              <span className="results-meta-label">Deadline</span>
              <span>{analysis.deadline}</span>
            </div>
          )}
          {analysis.priority && (
            <div className="results-meta-item">
              <span className="results-meta-label">Priority</span>
              <PriorityBadge priority={analysis.priority} />
            </div>
          )}
        </div>
      </div>

      {participants?.length > 0 && (
        <div className="card">
          <h3 className="card-title">Participants</h3>
          <ul className="results-participants">
            {participants.map((p, i) => (
              <li key={i}>
                <span className="results-participant-name">{p.name}</span>
                <span className="results-participant-email">{p.email}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {analysis.summary && (
        <div className="card">
          <h3 className="card-title">Summary</h3>
          <p className="results-summary">{analysis.summary}</p>
        </div>
      )}

      {analysis.keyPoints?.length > 0 && (
        <div className="card">
          <h3 className="card-title">Key Points</h3>
          <ul className="results-list">
            {analysis.keyPoints.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ul>
        </div>
      )}

      {analysis.actionItems?.length > 0 && (
        <div className="card">
          <h3 className="card-title">Action Items</h3>
          <ul className="results-action-items">
            {analysis.actionItems.map((item, i) => (
              <li key={i}>
                <span className="results-action-num">{i + 1}</span>
                <span>{formatActionItem(item)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {calendarEvents.length > 0 && (
        <div className="card">
          <h3 className="card-title">Calendar Events</h3>
          <ul className="results-calendar-events">
            {calendarEvents.map((event, i) => (
              <li key={i}>
                <div className="results-calendar-main">
                  <span className="results-calendar-title">{event.title}</span>
                  {event.deadline && (
                    <span className="results-calendar-deadline">Due {event.deadline}</span>
                  )}
                </div>
                {event.eventLink && (
                  <a href={event.eventLink} target="_blank" rel="noopener noreferrer">
                    Open in Google Calendar
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {workflow?.transcript && (
        <details className="card results-transcript">
          <summary className="card-title" style={{ marginBottom: 0, cursor: "pointer" }}>
            Full Transcript
          </summary>
          <p className="results-transcript-text">{workflow.transcript}</p>
        </details>
      )}
    </div>
  );
}
