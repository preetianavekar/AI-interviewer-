# AI-Driven Automated Interviewer for Project Presentations

A hackathon-ready system that listens to a student's project presentation (screen + speech), generates adaptive interview questions in real time, and produces scoring + feedback on technical depth, clarity, originality, and implementation.

## Problem
- Students present complex projects, but manual evaluation is inconsistent and time-consuming.
- No real-time, adaptive questioning based on what is shown and said.
- Need a low-bandwidth, demo-friendly solution for live presentations.

## Solution
This project simulates a live AI interviewer:
- Ingests screen text (OCR) and speech transcript (STT)
- Generates context-aware questions
- Produces scores + feedback
- Designed for hackathons and fast demos

## Key Features
- OCR/STT input ingestion (text-first for demos)
- Adaptive question generation
- Follow-up prompts based on responses
- Scoring: Technical Depth, Clarity, Originality, Implementation
- Session storage (in-memory for demo)

## Architecture (Hackathon MVP)
```
Screen Share -> OCR Text
Speech Audio -> STT Transcript
        |
        v
Content Fusion + Question Generator
        |
        v
Scores + Feedback
```

## API Endpoints
Base URL: http://localhost:5000

- POST /api/ingest/audio
  Accepts { "transcript": "..." } (demo) or { "audioBase64": "..." } (returns STT not configured)

- POST /api/ingest/screen
  Accepts { "ocrText": "..." } (demo) or { "imageBase64": "..." } (returns OCR not configured)

- POST /api/ai/questions
  Accepts { "screenText": "...", "speechText": "...", "notes": "..." }

- POST /api/score
  Accepts { "screenText": "...", "speechText": "...", "notes": "...", "responses": [] }

- POST /api/pipeline
  Full pipeline:
  { "ocrText": "...", "transcript": "...", "uiNotes": "...", "codeNotes": "...", "diagramNotes": "...", "responses": [] }

- GET /api/session/:id
  Fetch stored interview session

## Tech Stack
Frontend
- React + Vite
- Custom CSS UI

Backend
- Node.js + Express
- In-memory session store

AI Logic (Hackathon-ready heuristics)
- Keyword-based question generation
- Scoring for evaluation categories
- Follow-up logic based on response depth

## Getting Started

Backend
```
cd backend
node server.js
```
Runs at http://localhost:5000

Frontend
```
cd frontend/frontend
npm install
npm run dev
```
Runs at http://localhost:5173

## Demo Input Example
```
{
  "ocrText": "Slides show OCR + STT pipeline and rubric heatmap",
  "transcript": "We run OCR on frames and adapt questions based on topic drift. Latency is 1.8s.",
  "uiNotes": "Live dashboard with rubric coverage",
  "codeNotes": "Node + React + Mongo + Redis",
  "diagramNotes": "Capture -> preprocess -> OCR/STT -> topic model -> generator",
  "responses": ["We prioritized low bandwidth delivery."]
}
```

## Roadmap
- Plug in real OCR (Tesseract or Vision API)
- Plug in real STT (Whisper or cloud STT)
- Replace heuristic scoring with LLM-based evaluation
- Persist sessions in MongoDB
- Live WebRTC screen/audio capture

## License
MIT
