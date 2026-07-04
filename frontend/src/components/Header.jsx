import { useEffect, useState } from "react";
import { checkHealth } from "../api/client";
import "./Header.css";

export default function Header() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    checkHealth()
      .then(() => setStatus("online"))
      .catch(() => setStatus("offline"));
  }, []);

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="header-logo">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M14 7v7l5 3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="header-name">MinuteMind</span>
        </div>

        <div className={`header-status header-status--${status}`}>
          <span className="header-status-dot" />
          {status === "checking" && "Connecting…"}
          {status === "online" && "API Online"}
          {status === "offline" && "API Offline"}
        </div>
      </div>
    </header>
  );
}
