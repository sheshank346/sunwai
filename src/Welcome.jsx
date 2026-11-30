import { useRef, useState } from 'react'
import { speakThen, hasVoice } from './speech'

const LINES = [
  { lang: 'hi-IN', hello: 'नमस्ते', text: 'सुनवाई, दुकानदारों का साथी।' },
  { lang: 'en-IN', hello: 'Hello', text: 'Sunwai, the shopkeeper’s companion.' },
  { lang: 'kn-IN', hello: 'ನಮಸ್ಕಾರ', text: 'ಸುನ್ವಾಯ್, ಅಂಗಡಿಯವರ ಸಂಗಾತಿ.' },
  { lang: 'mr-IN', hello: 'नमस्कार', text: 'सुनवाई, दुकानदारांचा साथी.' },
  { lang: 'ta-IN', hello: 'வணக்கம்', text: 'சுன்வாய், கடைக்காரர்களின் தோழன்.' },
  { lang: 'bn-IN', hello: 'নমস্কার', text: 'সুনওয়াই, দোকানদারদের সাথী।' },
]

function MicIcon({ size }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="2" width="6" height="12" rx="3" fill="#ffffff" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <line x1="12" y1="18" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
    </svg>
  )
}

export default function Welcome() {
  const [open, setOpen] = useState(true)
  const [current, setCurrent] = useState(-1)
  const stopped = useRef(false)

  function play(i) {
    if (stopped.current || i >= LINES.length) {
      setCurrent(-1)
      return setOpen(false)
    }
    const line = LINES[i]
    setCurrent(i)
    if (!hasVoice(line.lang)) return play(i + 1)
    speakThen(line.text, line.lang, () => play(i + 1))
  }

  function skip() {
    stopped.current = true
    window.speechSynthesis.cancel()
    setOpen(false)
  }

  if (!open) return null

  const cardStyle = {
    flex: 1,
    background: 'rgba(255,255,255,0.14)',
    borderRadius: 14,
    padding: '14px 6px',
    border: '1px solid rgba(255,255,255,0.35)',
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 50, overflowY: 'auto',
        background: 'linear-gradient(165deg, #1f2a55 0%, #2c3a73 55%, #8a4a1c 130%)',
        color: '#ffffff', display: 'flex', justifyContent: 'center',
      }}
    >
      <style>{`
        @keyframes sunwai-pulse { 0% { transform: scale(1); opacity: .9 } 100% { transform: scale(1.7); opacity: 0 } }
        @keyframes sunwai-float { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
      `}</style>

      <div style={{ width: '100%', maxWidth: 480, padding: 24, boxSizing: 'border-box', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '100%' }}>
                    <div style={{ height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
              </svg>
            </div>
          <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '5px solid #e8892b', animation: 'sunwai-pulse 2.2s infinite' }} />
          <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '5px solid #f2a65a', animation: 'sunwai-pulse 2.2s 1.1s infinite' }} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'linear-gradient(135deg, #e8892b, #f2a65a)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.35)' }}>
            <MicIcon size={72} />
          </div>
        </div>

        <div role="heading" aria-level={1} style={{ fontFamily: 'Georgia, serif', fontSize: 54, fontWeight: 700, letterSpacing: 2 }}>
          Sunwai
        </div>
        <div style={{ fontSize: 22, color: '#f2c98f', margin: '6px 0 4px' }}>सुनवाई, दुकानदारों का साथी</div>
        <div style={{ fontSize: 16, color: '#ffffff', fontStyle: 'italic', marginBottom: 20 }}>
          Your voice keeps the books. Your books win the hearing.
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 22 }}>
          {LINES.map((l, i) => (
            <span
              key={l.lang}
              style={{
                padding: '6px 14px', borderRadius: 20, fontSize: 16, color: '#ffffff',
                background: current === i ? '#e8892b' : 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.4)',
                transition: 'background .3s',
              }}
            >
              {l.hello}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 26 }}>
          <div style={cardStyle}>
            <div style={{ height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MicIcon size={30} />
            </div>
            <div style={{ fontWeight: 700, marginTop: 6, color: '#ffffff' }}>Speak</div>
            <div style={{ fontSize: 13, color: '#ffffff' }}>Say the udhaar (credit)</div>
          </div>
          <div style={cardStyle}>
            <div style={{ height: 34, fontSize: 28, lineHeight: '34px' }}>✅</div>
            <div style={{ fontWeight: 700, marginTop: 6, color: '#ffffff' }}>Confirm</div>
            <div style={{ fontSize: 13, color: '#ffffff' }}>Hear it back</div>
          </div>
          <div style={cardStyle}>
            <div style={{ height: 34, fontSize: 28, lineHeight: '34px' }}>💬</div>
            <div style={{ fontWeight: 700, marginTop: 6, color: '#ffffff' }}>Remind</div>
            <div style={{ fontSize: 13, color: '#ffffff' }}>Polite, in your language</div>
          </div>
        </div>

        <button
          onClick={() => play(0)}
          aria-label="Welcome to Sunwai. Tap to hear Sunwai introduce itself and begin."
          style={{ width: '100%', height: 90, fontSize: 24, borderRadius: 20, border: 'none', background: '#e8892b', color: '#ffffff', boxShadow: '0 8px 20px rgba(232,137,43,0.5)' }}
        >
          Tap to begin →
        </button>
        <button onClick={skip} style={{ marginTop: 18, background: 'none', border: 'none', color: '#ffffff', textDecoration: 'underline', fontSize: 17 }}>
          Skip
        </button>
      </div>
    </div>
  )
}