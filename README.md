# MinuteMind

Turn meeting recordings into action. Upload an audio file and MinuteMind transcribes it, summarizes the discussion, extracts action items, generates a PDF report, emails it to participants, and creates calendar events for follow-up tasks.

**Live demo:** _add your Vercel URL here_

---

## How it works

1. Upload a meeting recording (MP3, WAV, or M4A) along with participant names/emails.
2. The backend transcribes the audio (via Gemini or Whisper).
3. The transcript is analyzed to produce a summary, key points, action items, and deadlines.
4. A PDF report is generated from the analysis.
5. The report is emailed to participants (optional).
6. Calendar events are created for each action item's deadline (optional).

---

## Tech stack

**Frontend**
- React 19 + Vite
- Plain CSS (no framework)

**Backend**
- Node.js + Express
- Multer (file uploads)
- Google Gemini API (transcription + analysis) or OpenAI Whisper API (transcription)
- PDFKit (report generation)
- Nodemailer (email delivery)
- Google Calendar API via `googleapis` (calendar events)

---

## Project structure

```
Minutemind-project/
├── backend/
│   ├── src/
│   │   ├── config/         # env-driven config for whisper, gemini, email, calendar, multer
│   │   ├── controllers/    # request handlers
│   │   ├── middleware/     # upload, validation, error handling
│   │   ├── routes/         # /health, /meeting
│   │   ├── services/       # transcription, analysis, PDF, email, calendar, workflow orchestration
│   │   ├── utils/          # helpers
│   │   ├── app.js          # Express app setup (CORS, middleware, routes)
│   │   └── server.js       # entry point
│   ├── uploads/            # temp storage for uploaded audio (gitignored)
│   ├── reports/            # generated PDF reports (gitignored)
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/             # API client + base URL resolution
    │   ├── components/      # UploadForm, AudioDropzone, ParticipantInput, ProcessingView, ResultsView, Header
    │   └── App.jsx
    └── vite.config.js
```

---

## Getting started locally

### Prerequisites
- Node.js 18+
- npm
- A Gemini API key ([Google AI Studio](https://aistudio.google.com/app/apikey)) and/or an OpenAI API key (for Whisper)

### 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and fill in at least the transcription provider you plan to use (see [Environment variables](#environment-variables) below). Then start it:

```bash
npm run dev     # with auto-reload (nodemon)
# or
npm start
```

The API runs on `http://localhost:3000` by default. Confirm it's up:

```bash
curl http://localhost:3000/health
# {"status":"ok","message":"MinuteMind is healthy"}
```

### 2. Frontend setup

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). In development, Vite proxies `/api/*` requests to `http://localhost:3000` (see `vite.config.js`), so no extra configuration is needed locally.

---

## Environment variables

Set these in `backend/.env` locally, and in your hosting platform's environment variable settings for deployment.

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Port the server listens on. Leave unset in production — most hosts (Render, Railway, etc.) assign this automatically. |
| `NODE_ENV` | `development` | `development` or `production`. |
| `TRANSCRIPTION_PROVIDER` | `whisper` | Set to `gemini` to transcribe audio with Gemini instead of Whisper. |
| `WHISPER_API_KEY` | — | OpenAI API key, required if using Whisper for transcription. |
| `WHISPER_API_URL` | `https://api.openai.com/v1/audio/transcriptions` | Whisper endpoint. |
| `WHISPER_MODEL` | `whisper-1` | Whisper model name. |
| `WHISPER_MOCK_MODE` | `true` | If `true` (or no API key present), returns a placeholder transcript instead of calling the real API. Useful for local dev without API costs. |
| `GEMINI_API_KEY` | — | Google AI Studio API key, required for analysis, and for transcription if `TRANSCRIPTION_PROVIDER=gemini`. |
| `GEMINI_API_URL` | auto-built from `GEMINI_MODEL` | Advanced override only — leave unset so the URL always matches `GEMINI_MODEL`. |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model used for both transcription (if selected) and analysis. |
| `GEMINI_MOCK_MODE` | `true` | Same as `WHISPER_MOCK_MODE`, for Gemini. |
| `EMAIL_HOST` / `EMAIL_PORT` / `EMAIL_SECURE` | `smtp.gmail.com` / `587` / `false` | SMTP server settings for sending report emails. |
| `EMAIL_USER` / `EMAIL_PASS` | — | SMTP credentials (for Gmail, use an [App Password](https://myaccount.google.com/apppasswords), not your regular password). |
| `EMAIL_FROM` | — | "From" address for outgoing emails. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REDIRECT_URI` / `GOOGLE_REFRESH_TOKEN` | — | OAuth credentials for Google Calendar event creation. |
| `GOOGLE_CALENDAR_ID` | `primary` | Target calendar for created events. |
| `GOOGLE_CALENDAR_MOCK_MODE` | `true` | If `true` (or credentials missing), simulates calendar event creation instead of calling the real API. |

**Frontend** (`frontend/.env` locally, or Vercel project env vars):

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `/api` | Full base URL of the deployed backend, e.g. `https://your-backend.up.railway.app`. **Must include the `https://` scheme and have no trailing slash or `/api` suffix.** Not needed locally (Vite's dev proxy handles it). |

> Any of the mock-mode flags can be left `true` to run the whole flow end-to-end with placeholder data and no external API calls or costs — useful for demoing the UI.

---

## API reference

Base URL: your backend's root (no `/api` prefix).

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check. Returns `{ status: "ok", message: "MinuteMind is healthy" }`. |
| `POST` | `/meeting/process` | Multipart form-data: `audio` (file), `participants` (JSON string array of `{name, email}`), optional `recipients`, `meetingDate`. Runs the full pipeline and returns transcript, analysis, PDF path, email results, and calendar events. |
| `GET` | `/meeting/reports/:filename` | Downloads a generated PDF report by filename. |

---

## Deployment

This is set up as two separately deployed pieces:

### Backend → Render / Railway (not Vercel)

The backend is a long-running Express server (`app.listen(...)`) that also writes temporary files to disk (`uploads/`, `reports/`). This doesn't fit Vercel's serverless model (read-only filesystem, short-lived functions). Use a platform built for persistent Node servers instead:

1. Connect your repo, set **Root Directory** to `backend`.
2. Build command: `npm install`. Start command: `npm start`.
3. Add all the backend environment variables listed above (skip `PORT` — the platform assigns it).
4. Deploy, then verify `https://<your-backend-url>/health` responds correctly.

### Frontend → Vercel

1. Import the repo, set **Root Directory** to `frontend`.
2. Framework preset: Vite (auto-detected). Build command: `npm run build`. Output directory: `dist`.
3. Add environment variable `VITE_API_URL` = your backend's full URL (with `https://`, no trailing slash, no `/api` suffix).
4. Deploy. Since Vite bakes environment variables in at build time, any later change to `VITE_API_URL` requires a redeploy to take effect.
5. The backend's CORS config (`backend/src/app.js`) already allows any `*.vercel.app` origin, so no extra CORS setup should be needed for a standard Vercel deployment.

---

## Troubleshooting

- **"API Offline" / "Failed to fetch" on the deployed frontend** — usually means `VITE_API_URL` is missing, wasn't rebuilt after being set, or is missing its `https://` scheme.
- **Transcript always says "Mock transcript..."** — a mock mode flag is on, or the relevant API key is missing/not loaded. Confirm you're running commands from inside `backend/` (so `.env` is found) and that `*_MOCK_MODE=false` plus a valid API key are set.
- **Gemini returns a 404 for a model name** — the model in use has likely been retired by Google; update `GEMINI_MODEL` to a currently supported model (e.g. `gemini-2.5-flash`).

---

## License

Add your license here.
