import "./ParticipantInput.css";

const EMPTY = { name: "", email: "" };

export default function ParticipantInput({ participants, onChange }) {
  function update(index, field, value) {
    const next = participants.map((p, i) =>
      i === index ? { ...p, [field]: value } : p
    );
    onChange(next);
  }

  function add() {
    onChange([...participants, { ...EMPTY }]);
  }

  function remove(index) {
    if (participants.length <= 1) return;
    onChange(participants.filter((_, i) => i !== index));
  }

  return (
    <div className="participants">
      {participants.map((p, i) => (
        <div key={i} className="participant-row">
          <div className="form-group participant-name">
            <label htmlFor={`name-${i}`}>Name</label>
            <input
              id={`name-${i}`}
              type="text"
              placeholder="Jane Smith"
              value={p.name}
              onChange={(e) => update(i, "name", e.target.value)}
            />
          </div>
          <div className="form-group participant-email">
            <label htmlFor={`email-${i}`}>Email</label>
            <input
              id={`email-${i}`}
              type="email"
              placeholder="jane@company.com"
              value={p.email}
              onChange={(e) => update(i, "email", e.target.value)}
            />
          </div>
          {participants.length > 1 && (
            <button
              type="button"
              className="btn-icon participant-remove"
              onClick={() => remove(i)}
              aria-label="Remove participant"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M18 6L6 18M6 6l12 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>
      ))}
      <button type="button" className="btn btn-secondary participant-add" onClick={add}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 5v14M5 12h14"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        Add participant
      </button>
    </div>
  );
}
