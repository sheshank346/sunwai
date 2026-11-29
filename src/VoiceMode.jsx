import { useRef, useState } from 'react'
import { listen, speakThen } from './speech'
import { parseHowMuchAny, parseOverdue, parseRemindList, parseYesNo } from './parser'
import { sayings, findDue, overdueSaying } from './answers'
import { draftReminder, whatsappLink, phrases } from './reminder'

export default function VoiceMode({ summary, lang, onSent, phones = {} }) {
  const [on, setOn] = useState(false)
  const [heard, setHeard] = useState('')
  const [drafts, setDrafts] = useState([])
  const active = useRef(false)
  const draftsRef = useRef([])
  const confirming = useRef(false)
  const s = sayings(lang)

  function startReminders(names) {
    const p = phrases(lang)
    const rows = names.map((n) => findDue(summary, n)).filter(Boolean)
    const missing = rows.find((r) => !/^\d{10}$/.test(phones[r.name] || ''))
    if (rows.length === 0 || missing) return speakThen(p.needPhone, lang, turn)
    const list = rows.map((r) => ({
      name: r.name,
      phone: phones[r.name],
      text: draftReminder(r.name, r.balance, r.oldestDays, 'gentle', lang),
    }))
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

        const name = parseHowMuchAny(text, summary.map((r) => r.name))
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
    confirming.current = false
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
      {drafts.map((d) => (
        <p key={d.name}>
          <strong>{d.name}</strong>: {d.text}
          <br />
          <a href={whatsappLink(d.phone, d.text)} target="_blank">Open WhatsApp for {d.name}</a>
        </p>
      ))}
    </div>
  )
}