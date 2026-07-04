import { useEffect, useState } from "react";
import "./ProcessingView.css";

const STEPS = [
  { id: "transcribe", label: "Transcribing audio", icon: "🎙️" },
  { id: "analyze", label: "Analyzing with AI", icon: "🧠" },
  { id: "pdf", label: "Generating PDF report", icon: "📄" },
  { id: "email", label: "Sending emails", icon: "✉️" },
  { id: "calendar", label: "Creating calendar events", icon: "📅" },
];

export default function ProcessingView() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="card processing fade-in">
      <div className="processing-spinner-wrap">
        <div className="processing-spinner" />
      </div>

      <h2 className="processing-title">Processing your meeting</h2>
      <p className="processing-subtitle">
        This may take a minute depending on the recording length…
      </p>

      <ul className="processing-steps">
        {STEPS.map((step, i) => {
          const done = i < activeStep;
          const active = i === activeStep;
          return (
            <li
              key={step.id}
              className={`processing-step ${done ? "processing-step--done" : ""} ${active ? "processing-step--active" : ""}`}
            >
              <span className="processing-step-icon">{step.icon}</span>
              <span className="processing-step-label">{step.label}</span>
              {done && (
                <svg className="processing-step-check" width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 6L9 17l-5-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {active && <span className="processing-step-pulse" />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
