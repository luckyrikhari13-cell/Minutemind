import { useState } from "react";
import Header from "./components/Header";
import UploadForm from "./components/UploadForm";
import ProcessingView from "./components/ProcessingView";
import ResultsView from "./components/ResultsView";
import { processMeeting } from "./api/client";
import "./App.css";

export default function App() {
  const [step, setStep] = useState("upload");
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  async function handleSubmit(formData) {
    setError(null);
    setStep("processing");

    try {
      const data = await processMeeting(formData);
      setResult(data);
      setStep("results");
    } catch (err) {
      setError(err.message);
      setStep("upload");
    }
  }

  function handleReset() {
    setStep("upload");
    setResult(null);
    setError(null);
  }

  return (
    <div className="app">
      <Header />
      <main className="app-main">
        <section className="hero">
          <div className="hero-eyebrow">
            <span>AI-Powered</span>
          </div>
          <h1>
            Turn meetings into <em>action</em>
          </h1>
          <p>
            Upload your meeting recording and get an instant transcript, AI summary,
            PDF report, and calendar events — all in one flow.
          </p>
        </section>

        {error && <div className="error-banner">{error}</div>}

        {step === "upload" && <UploadForm onSubmit={handleSubmit} />}
        {step === "processing" && <ProcessingView />}
        {step === "results" && result && (
          <ResultsView result={result} onReset={handleReset} />
        )}
      </main>
    </div>
  );
}
