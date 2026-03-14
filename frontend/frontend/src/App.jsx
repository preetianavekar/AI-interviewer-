import { useState } from 'react'
import './App.css'

function App() {
  const [screenText, setScreenText] = useState('')
  const [speechText, setSpeechText] = useState('')
  const [uiNotes, setUiNotes] = useState('')
  const [codeNotes, setCodeNotes] = useState('')
  const [diagramNotes, setDiagramNotes] = useState('')
  const [responses, setResponses] = useState([])
  const [responseDraft, setResponseDraft] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  const fillSample = () => {
    setScreenText(
      'Slides show architecture: WebRTC screen share, OCR pipeline, STT (Whisper), LLM question generator, scoring rubric service.'
    )
    setSpeechText(
      'We built a real-time interviewer that captures audio and screen frames, runs OCR, and transcribes speech. It adapts questions based on topic shifts. Latency averages 1.8 seconds and accuracy is 91%.'
    )
    setUiNotes('Live dashboard with confidence timeline, question queue, and rubric heatmap.')
    setCodeNotes('Node + Express backend, React UI, MongoDB for sessions, Redis cache.')
    setDiagramNotes('Data flow diagram includes capture -> preprocess -> OCR/STT -> topic model -> question generator.')
    setResponses([])
    setAnalysis(null)
    setError('')
  }

  const addResponse = () => {
    if (!responseDraft.trim()) return
    setResponses((prev) => [...prev, responseDraft.trim()])
    setResponseDraft('')
  }

  const runAnalysis = async () => {
    setStatus('loading')
    setError('')
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          screenText,
          speechText,
          uiNotes,
          codeNotes,
          diagramNotes,
          responses,
        }),
      })
      if (!res.ok) {
        throw new Error('Backend error')
      }
      const data = await res.json()
      setAnalysis(data)
      setStatus('ready')
    } catch (err) {
      setStatus('error')
      setError('Unable to reach the backend. Start the server on port 5000.')
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">AI-Driven Automated Interviewer</p>
          <h1>Live Project Interview Studio</h1>
          <p className="subhead">
            Simulate OCR + STT capture, run adaptive questioning, and generate scoring
            in seconds. Built for low-bandwidth demos.
          </p>
        </div>
        <div className="hero-card">
          <p className="hero-label">Session Status</p>
          <div className={`status ${status}`}>
            <span></span>
            {status === 'idle' && 'Waiting for input'}
            {status === 'loading' && 'Analyzing'}
            {status === 'ready' && 'Interview generated'}
            {status === 'error' && 'Backend offline'}
          </div>
          <button className="ghost" onClick={fillSample}>
            Load Demo Data
          </button>
        </div>
      </header>

      <main className="grid">
        <section className="panel">
          <div className="panel-header">
            <h2>Capture Inputs</h2>
            <p>Paste OCR text, transcripts, and notes from the presentation.</p>
          </div>

          <label>
            Screen OCR Summary
            <textarea
              value={screenText}
              onChange={(event) => setScreenText(event.target.value)}
              placeholder="Slides, UI text, diagrams..."
              rows={4}
            />
          </label>

          <label>
            Speech Transcript (STT)
            <textarea
              value={speechText}
              onChange={(event) => setSpeechText(event.target.value)}
              placeholder="What the presenter said..."
              rows={4}
            />
          </label>

          <div className="split">
            <label>
              UI Notes
              <textarea
                value={uiNotes}
                onChange={(event) => setUiNotes(event.target.value)}
                placeholder="User flows, dashboards, interactions..."
                rows={3}
              />
            </label>
            <label>
              Code Notes
              <textarea
                value={codeNotes}
                onChange={(event) => setCodeNotes(event.target.value)}
                placeholder="Stack, services, modules..."
                rows={3}
              />
            </label>
          </div>

          <label>
            Diagram Notes
            <textarea
              value={diagramNotes}
              onChange={(event) => setDiagramNotes(event.target.value)}
              placeholder="Pipelines, data flow, architecture..."
              rows={3}
            />
          </label>

          <div className="actions">
            <button className="primary" onClick={runAnalysis}>
              Generate Interview
            </button>
            <button className="ghost" onClick={() => setAnalysis(null)}>
              Clear Output
            </button>
          </div>

          {error && <div className="error">{error}</div>}
        </section>

        <section className="panel output">
          <div className="panel-header">
            <h2>Interview Output</h2>
            <p>Adaptive questions, follow-ups, and scoring based on content.</p>
          </div>

          <div className="pill-row">
            <span className="pill">OCR + STT Fusion</span>
            <span className="pill">Adaptive Q&A</span>
            <span className="pill">Real-time Scoring</span>
          </div>

          <div className="block">
            <h3>Generated Questions</h3>
            {analysis?.questions?.length ? (
              <ul>
                {analysis.questions.map((question, index) => (
                  <li key={`question-${index}`}>{question}</li>
                ))}
              </ul>
            ) : (
              <p className="muted">Run the analysis to see questions.</p>
            )}
          </div>

          <div className="block">
            <h3>Follow-up Prompt</h3>
            {analysis?.followUps?.length ? (
              <p>{analysis.followUps[0]}</p>
            ) : (
              <p className="muted">Add a response to trigger follow-ups.</p>
            )}
          </div>

          <div className="block">
            <h3>Scores</h3>
            {analysis?.scores ? (
              <div className="score-grid">
                <div>
                  <span>Technical Depth</span>
                  <strong>{analysis.scores.technicalDepth}/5</strong>
                </div>
                <div>
                  <span>Clarity</span>
                  <strong>{analysis.scores.clarity}/5</strong>
                </div>
                <div>
                  <span>Originality</span>
                  <strong>{analysis.scores.originality}/5</strong>
                </div>
                <div>
                  <span>Implementation</span>
                  <strong>{analysis.scores.implementation}/5</strong>
                </div>
              </div>
            ) : (
              <p className="muted">Scores appear after analysis.</p>
            )}
          </div>

          <div className="block">
            <h3>Feedback</h3>
            {analysis?.feedback ? (
              <div className="feedback">
                <div>
                  <p className="label">Strengths</p>
                  <ul>
                    {analysis.feedback.strengths.map((item, index) => (
                      <li key={`strength-${index}`}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="label">Improvements</p>
                  <ul>
                    {analysis.feedback.improvements.map((item, index) => (
                      <li key={`gap-${index}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="muted">Feedback will render here.</p>
            )}
          </div>

          <div className="block">
            <h3>Response Simulator</h3>
            <p className="muted">
              Add a presenter response to see follow-up questions adapt.
            </p>
            <div className="response-input">
              <input
                value={responseDraft}
                onChange={(event) => setResponseDraft(event.target.value)}
                placeholder="Explain the OCR tradeoff or latency optimization..."
              />
              <button className="ghost" onClick={addResponse}>
                Add Response
              </button>
            </div>
            {responses.length > 0 && (
              <ul className="response-list">
                {responses.map((response, index) => (
                  <li key={`response-${index}`}>{response}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
