const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const TECH_KEYWORDS = [
  "react",
  "vite",
  "node",
  "express",
  "mongodb",
  "mongoose",
  "postgres",
  "mysql",
  "sqlite",
  "redis",
  "firebase",
  "jwt",
  "oauth",
  "webrtc",
  "websocket",
  "socket",
  "ocr",
  "stt",
  "whisper",
  "opencv",
  "pytesseract",
  "tensorflow",
  "pytorch",
  "llm",
  "embedding",
  "vector",
  "docker",
  "kubernetes",
  "aws",
  "gcp",
  "azure",
];

const ORIGINALITY_SIGNALS = [
  "adaptive",
  "real-time",
  "low bandwidth",
  "offline",
  "edge",
  "privacy",
  "consent",
  "explainable",
  "bias",
  "rubric",
];

const IMPLEMENTATION_SIGNALS = [
  "implemented",
  "built",
  "integrated",
  "deployed",
  "tested",
  "benchmarked",
  "instrumented",
];

const SENTENCE_BREAK = /[.!?]\s/;

const normalize = (value) => (value || "").toString().toLowerCase();

const findMatches = (text, keywords) =>
  keywords.filter((keyword) => text.includes(keyword));

const countNumbers = (text) => (text.match(/\d+/g) || []).length;

const deriveQuestions = ({ combined, techMatches, metricsCount }) => {
  const questions = [
    "Walk me through the data flow from screen capture to scoring.",
    "How do you keep the interview adaptive without drifting off-topic?",
  ];

  if (combined.includes("ocr") || combined.includes("screen")) {
    questions.push("What OCR approach did you use, and how do you handle noisy slides?");
  }

  if (combined.includes("stt") || combined.includes("speech") || combined.includes("audio")) {
    questions.push("Which speech-to-text model did you choose, and why?");
  }

  if (combined.includes("webrtc") || combined.includes("stream")) {
    questions.push("How do you manage latency for live transcription and feedback?");
  }

  if (metricsCount === 0) {
    questions.push("What metrics do you track to validate accuracy and latency?");
  }

  if (techMatches.length === 0) {
    questions.push("Which core technologies or libraries are most critical in your stack?");
  }

  questions.push("How do you ensure fairness and reduce bias in automated scoring?");

  return questions.slice(0, 6);
};

const followUpPrompts = (responses) => {
  if (!responses || responses.length === 0) {
    return [
      "Give one concrete example of a follow-up question your system would ask.",
    ];
  }

  const last = normalize(responses[responses.length - 1]);
  const depthSignals = ["because", "tradeoff", "latency", "accuracy", "pipeline"];
  const hasDepth = depthSignals.some((signal) => last.includes(signal));

  return hasDepth
    ? ["What would you improve if you had two more weeks?"]
    : ["Can you explain the technical tradeoffs in more detail?"];
};

const scoreDimensions = ({ combined, techMatches, metricsCount }) => {
  const sentenceCount = combined.split(SENTENCE_BREAK).filter(Boolean).length;
  const claritySignals = ["because", "therefore", "so", "in order to"];
  const clarityHits = claritySignals.filter((signal) => combined.includes(signal)).length;

  const technicalDepth = Math.min(
    5,
    1 +
      (techMatches.length >= 2 ? 2 : techMatches.length) +
      (combined.includes("ocr") || combined.includes("stt") ? 1 : 0) +
      (metricsCount > 0 ? 1 : 0)
  );

  const clarity = Math.min(
    5,
    1 +
      (sentenceCount >= 3 ? 2 : sentenceCount >= 2 ? 1 : 0) +
      (clarityHits > 0 ? 1 : 0)
  );

  const originality = Math.min(
    5,
    1 + findMatches(combined, ORIGINALITY_SIGNALS).length
  );

  const implementation = Math.min(
    5,
    1 + findMatches(combined, IMPLEMENTATION_SIGNALS).length
  );

  return { technicalDepth, clarity, originality, implementation };
};

const buildFeedback = ({ scores, techMatches, metricsCount }) => {
  const strengths = [];
  const gaps = [];

  if (scores.technicalDepth >= 4) strengths.push("Strong technical grounding.");
  if (scores.clarity >= 4) strengths.push("Clear, structured explanations.");
  if (scores.originality >= 4) strengths.push("Distinctive product thinking.");
  if (scores.implementation >= 4) strengths.push("Evidence of real implementation.");

  if (techMatches.length === 0) gaps.push("Call out the tech stack explicitly.");
  if (metricsCount === 0) gaps.push("Add concrete metrics for accuracy and latency.");
  if (scores.clarity <= 2) gaps.push("Use a step-by-step story for the pipeline.");

  return {
    strengths: strengths.length ? strengths : ["Good overall coverage."],
    improvements: gaps.length ? gaps : ["No major gaps detected."],
  };
};

app.get("/", (req, res) => {
  res.send("Backend running successfully");
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "ai-interviewer", timestamp: Date.now() });
});

app.post("/api/analyze", (req, res) => {
  const {
    screenText = "",
    speechText = "",
    uiNotes = "",
    codeNotes = "",
    diagramNotes = "",
    responses = [],
  } = req.body || {};

  const combined = normalize(
    [screenText, speechText, uiNotes, codeNotes, diagramNotes, ...(responses || [])].join(" ")
  );

  const techMatches = findMatches(combined, TECH_KEYWORDS);
  const metricsCount = countNumbers(combined);

  const questions = deriveQuestions({ combined, techMatches, metricsCount });
  const followUps = followUpPrompts(responses || []);
  const scores = scoreDimensions({ combined, techMatches, metricsCount });
  const feedback = buildFeedback({ scores, techMatches, metricsCount });

  res.json({
    extracted: {
      techMatches,
      metricsDetected: metricsCount,
      keywords: Array.from(new Set(techMatches.concat(findMatches(combined, ORIGINALITY_SIGNALS)))),
    },
    questions,
    followUps,
    scores,
    feedback,
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});




