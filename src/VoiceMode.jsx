import { useRef, useState } from 'react'
import { listen, speakThen } from './speech'
import { parseHowMuch, parseOverdue, parseRemindList, parseYesNo } from './parser'
import { sayings, findDue, overdueSaying } from './answers'
import { draftReminder, whatsappLink, phrases } from './reminder'

export default function VoiceMode({ summary, lang, onSent }) {
  const [on, setOn] = useState(false)
  const [heard, setHeard] = useState('')
  const active = useRef(false)
    const [phone, setPhone] = useState('')
  const [drafts, setDrafts] = useState([])
  const draftsRef = useRef([])
  const confirming = useRef(false)
  const s = sayings(lang)

   function startReminders(names) {
    const p = phrases(lang)
    if (!/^\d{10}$/.test(phone)) return speakThen(p.needPhone, lang, turn)
    const list = names.map((n) => {
      const row = findDue(summary, n)
      return { name: row.name, text: draftReminder(row.name, row.balance, row.oldestDays, 'gentle', lang) }
    })
    draftsRef.current = list
    setDrafts(list)
    confirming.current = true
    speakThen(list.map((d) => d.text).join(' ') + ' ' + p.ask, lang, turn)
  }

  function handleAnswer(text) {
    const p = phrases(lang)
    const answer = parseYesNo(text)
    if (answer === 'yes') {
      draftsRef.current.forEach((d) => onSent(d.name, d.text, lang))
      confirming.current = false
      speakThen(p.opening, lang, turn)
    } else if (answer === 'no') {
      confirming.current = false
      draftsRef.current = []
      setDrafts([])
      speakThen(p.cancelled, lang, turn)
    } else {
      speakThen(p.again, lang, turn)
    }
  }
  function turn() {
    if (!active.current) return
    let got = false
    let blocked = false
    listen(
      lang,
      (text) => {
        got = true
        setHeard(text)
                if (confirming.current) return handleAnswer(text)
        const remindNames = parseRemindList(text, summary.map((r) => r.name))
        if (remindNames.length) return startReminders(remindNames)
                const days = parseOverdue(text)
        if (days) return speakThen(overdueSaying(lang, days, summary), lang, turn)
        if (!name) return speakThen(s.again, lang, turn)
        const row = findDue(summary, name)
        speakThen(row ? s.balance(row.name, row.balance) : s.noDues(name), lang, turn)
      },
      (kind) => {
        if (kind === 'denied') blocked = true
      },
      () => {
        if (!got && !blocked) setTimeout(turn, 500)
      }
    )
  }

  function start() {
    active.current = true
    setOn(true)
    speakThen(s.greeting, lang, turn)
  }

  function stop() {
    active.current = false
    setOn(false)
    window.speechSynthesis.cancel()
  }

  return (
    <div>
      <button
        onClick={on ? stop : start}
        aria-label="Voice mode. Tap once to start, tap again to stop."
        style={{
          width: '100%', height: 140, fontSize: 24, border: 'none', borderRadius: 16,
          background: on ? '#2e7d4f' : '#1f2a55', color: '#fff', margin: '12px 0',
        }}
      >
        {on ? 'Listening... tap to stop' : 'Tap once to start voice mode'}
      </button>
      {on && <p><small>Heard: {heard || '...'}</small></p>}
            <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Test number (10 digits), type before starting"
        style={{ fontSize: 16, padding: 10, width: '100%', boxSizing: 'border-box' }}
      />
      {drafts.map((d) => (
        <p key={d.name}>
          <strong>{d.name}</strong>: {d.text}
          <br />
          <a href={whatsappLink(phone, d.text)} target="_blank">Open WhatsApp for {d.name}</a>
        </p>
      ))}
    </div>
  )
}