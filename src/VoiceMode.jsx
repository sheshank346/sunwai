import { useRef, useState } from 'react'
import { listen, speakThen } from './speech'
import {
  parseHowMuchAny, parseOverdue, parseRemindList, parseYesNo,
  parsePhoneRequest, digitsFromSpeech, parseSentence, wantsReminder, isThanks,
} from './parser'
import { nameFromWord, normalizeName } from './names'
import {
  sayings, findDue, overdueSaying, numsay, entrysay, spokenDate, clarifysay, closingsay,
} from './answers'
import { draftReminder, whatsappLink, phrases } from './reminder'

export default function VoiceMode({
  summary, lang, onSent, phones = {}, allNames = [], onPhone = () => {}, onAddEntry = () => {},
}) {
  const [on, setOn] = useState(false)
  const [heard, setHeard] = useState('')
  const [drafts, setDrafts] = useState([])
  const active = useRef(false)
  const draftsRef = useRef([])
  const confirming = useRef(false)
  const awaitingPhone = useRef(null)
  const pendingPhone = useRef(null)
  const pendingEntry = useRef(null)
  const pendingKind = useRef(null)
  const lastCustomer = useRef(null)

  const phonesRef = useRef(phones)
  const summaryRef = useRef(summary)
  const namesRef = useRef(allNames)
  phonesRef.current = phones
  summaryRef.current = summary
  namesRef.current = allNames

  const s = sayings(lang)
  const n = numsay(lang)
  const es = entrysay(lang)

  function findKnownName(text) {
    for (const w of text.split(/\s+/)) {
      const word = w.replace(/[.,?!।]+$/g, '')
      const fromList = nameFromWord(word)
      if (fromList) return fromList
      const guess = normalizeName(word)
      const match = namesRef.current.find((x) => x.toLowerCase() === String(guess).toLowerCase())
      if (match) return match
    }
    return null
  }

  function startReminders(names) {
    const p = phrases(lang)
    const rows = names.map((x) => findDue(summaryRef.current, x)).filter(Boolean)
    const missing = rows.find((r) => !/^\d{10}$/.test(phonesRef.current[r.name] || ''))
    if (rows.length === 0) return speakThen(p.again, lang, turn)
    if (missing) {
      awaitingPhone.current = missing.name
      return speakThen(n.askNumber(missing.name), lang, turn)
    }
    const list = rows.map((r) => ({
      name: r.name,
      phone: phonesRef.current[r.name],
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

  function handleKindAnswer(text) {
    const p = phrases(lang)
    const pending = pendingKind.current
    const kind = parseSentence(text + ' 1')
    if (kind.intent === 'add_credit' || kind.intent === 'add_payment') {
      const type = kind.intent === 'add_credit' ? 'credit' : 'payment'
      pendingKind.current = null
      pendingEntry.current = { name: pending.name, type, amount: pending.amount }
      return speakThen(es.confirm(pending.name, pending.amount, type, spokenDate(lang)), lang, turn)
    }
    speakThen(p.again, lang, turn)
  }

  function handleEntryAnswer(text) {
    const p = phrases(lang)
    const answer = parseYesNo(text)
    const pending = pendingEntry.current
    if (answer === 'yes') {
      onAddEntry(pending.name, pending.type, pending.amount)
      lastCustomer.current = pending.name
      namesRef.current = [...namesRef.current, pending.name]
      pendingEntry.current = null
      speakThen(es.saved(pending.name, pending.amount, spokenDate(lang)), lang, turn)
    } else if (answer === 'no') {
      pendingEntry.current = null
      speakThen(p.cancelled, lang, turn)
    } else {
      speakThen(p.again, lang, turn)
    }
  }

  function askConfirmNumber(name, phone) {
    pendingPhone.current = { name, phone }
    speakThen(n.confirm(name, phone.split('').join(' ')), lang, turn)
  }

  function handlePhoneAnswer(text) {
    const p = phrases(lang)
    const answer = parseYesNo(text)
    const pending = pendingPhone.current
    if (answer === 'yes') {
      onPhone(pending.name, pending.phone)
      phonesRef.current = { ...phonesRef.current, [pending.name]: pending.phone }
      lastCustomer.current = pending.name
      pendingPhone.current = null
      speakThen(n.saved(pending.name), lang, turn)
    } else if (answer === 'no') {
      pendingPhone.current = null
      speakThen(p.cancelled, lang, turn)
    } else {
      speakThen(p.again, lang, turn)
    }
  }

  function gotNumber(name, text) {
    const d = digitsFromSpeech(text)
    if (d.length < 10) return speakThen(n.badNumber, lang, turn)
    awaitingPhone.current = null
    askConfirmNumber(name, d.slice(-10))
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
        if (pendingKind.current) return handleKindAnswer(text)
        if (pendingEntry.current) return handleEntryAnswer(text)
        if (pendingPhone.current) return handlePhoneAnswer(text)
        if (confirming.current) return handleAnswer(text)
        if (awaitingPhone.current) return gotNumber(awaitingPhone.current, text)

        const note = parsePhoneRequest(text, namesRef.current)
        if (note) {
          const who = note.name || lastCustomer.current
          if (!who) return speakThen(n.noName, lang, turn)
          if (!note.phone) {
            awaitingPhone.current = who
            return speakThen(n.askNumber(who), lang, turn)
          }
          return askConfirmNumber(who, note.phone)
        }

        const rows = summaryRef.current
        const remindNames = parseRemindList(text, rows.map((r) => r.name))
        if (remindNames.length) return startReminders(remindNames)
        if (wantsReminder(text) && !findKnownName(text)) {
          if (lastCustomer.current) return startReminders([lastCustomer.current])
          return speakThen(s.again, lang, turn)
        }

        const entry = parseSentence(text)
        if ((entry.intent === 'add_credit' || entry.intent === 'add_payment') && entry.amount) {
          const who = findKnownName(text) || entry.customer
          if (!who) return speakThen(n.noName, lang, turn)
          const type = entry.intent === 'add_credit' ? 'credit' : 'payment'
          pendingEntry.current = { name: who, type, amount: entry.amount }
          return speakThen(es.confirm(who, entry.amount, type, spokenDate(lang)), lang, turn)
        }

        if (isThanks(text)) return speakThen(closingsay(lang), lang, turn)

        const days = parseOverdue(text)
        if (days) return speakThen(overdueSaying(lang, days, rows), lang, turn)

        if (entry.amount && entry.intent !== 'query_dues') {
          const who = findKnownName(text)
          if (who) {
            pendingKind.current = { name: who, amount: entry.amount }
            return speakThen(clarifysay(lang)(who, entry.amount), lang, turn)
          }
        }

        const name = parseHowMuchAny(text, rows.map((r) => r.name))
        if (!name) return speakThen(s.again, lang, turn)
        const row = findDue(rows, name)
        if (row) lastCustomer.current = row.name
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
    awaitingPhone.current = null
    pendingPhone.current = null
    pendingEntry.current = null
    pendingKind.current = null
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