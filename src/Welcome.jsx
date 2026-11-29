import { useRef, useState } from 'react'
import { speakThen, hasVoice } from './speech'

const LINES = [
  { lang: 'hi-IN', text: 'सुनवाई, दुकानदारों का साथी।' },
  { lang: 'en-IN', text: 'Sunwai, the shopkeeper’s companion.' },
  { lang: 'kn-IN', text: 'ಸುನ್ವಾಯ್, ಅಂಗಡಿಯವರ ಸಂಗಾತಿ.' },
  { lang: 'mr-IN', text: 'सुनवाई, दुकानदारांचा साथी.' },
  { lang: 'ta-IN', text: 'சுன்வாய், கடைக்காரர்களின் தோழன்.' },
  { lang: 'bn-IN', text: 'সুনওয়াই, দোকানদারদের সাথী।' },
]

export default function Welcome() {
  const [open, setOpen] = useState(true)
  const stopped = useRef(false)

  function play(i) {
    if (stopped.current || i >= LINES.length) return setOpen(false)
    const line = LINES[i]
    if (!hasVoice(line.lang)) return play(i + 1)
    speakThen(line.text, line.lang, () => play(i + 1))
  }

  function skip() {
    stopped.current = true
    window.speechSynthesis.cancel()
    setOpen(false)
  }

  if (!open) return null

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 50, background: '#1f2a55', color: '#fff',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: 24,
      }}
    >
      <h1 style={{ background: 'none', fontSize: 48 }}>Sunwai</h1>
      <p style={{ fontSize: 22, color: '#f2c98f' }}>सुनवाई, दुकानदारों का साथी</p>
      <button
        onClick={() => play(0)}
        aria-label="Welcome. Tap anywhere on this button to hear Sunwai speak and begin."
        style={{ width: '90%', maxWidth: 420, height: 160, fontSize: 26, borderRadius: 20, border: 'none', background: '#e8892b', color: '#fff' }}
      >
        Tap to begin
      </button>
      <button onClick={skip} style={{ marginTop: 24, background: 'none', border: 'none', color: '#fff', textDecoration: 'underline', fontSize: 18 }}>
        Skip
      </button>
    </div>
  )
}