import VoiceMode from './VoiceMode'
import Welcome from './Welcome'
import { smartParse } from './smart'
import ReminderBox from './ReminderBox'
import { useState, useEffect } from 'react'
import { loadEntries, saveEntries, addEntry, getSummary, demoEntries, loadLog, saveLog, addLog, loadPhones, savePhones } from './ledger'
import { parseSentence } from './parser'
import { LANGUAGES, listen, speak, speechSupported } from './speech'

export default function App() {
  const [entries, setEntries] = useState(loadEntries())
  const [sentence, setSentence] = useState('')
  const [pending, setPending] = useState(null)
  const [message, setMessage] = useState('')
  const [lang, setLang] = useState('hi-IN')
  const [listening, setListening] = useState(false)
  const [log, setLog] = useState(loadLog())
    const [phones, setPhones] = useState(loadPhones())

  useEffect(() => {
    savePhones(phones)
  }, [phones])

  function setPhoneFor(name, number) {
    setPhones((old) => ({ ...old, [name]: number.replace(/\D/g, '').slice(0, 10) }))
  }
  useEffect(() => {
    saveEntries(entries)
  }, [entries])
    useEffect(() => {
    saveLog(log)
  }, [log])

  function recordSent(customer, text, language) {
    setLog((old) => addLog(old, customer, text, language))
  }

  const summary = getSummary(entries)
  const total = summary.reduce((sum, row) => sum + row.balance, 0)

  function say(text) {
    setMessage(text)
    speak(text, 'en-IN')
  }

    async function understand(text) {
    let result = parseSentence(text)
    const understood =
      result.intent === 'query_dues' ||
      (result.intent !== 'unknown' && result.amount && result.customer)
    if (!understood) {
      const smart = await smartParse(text)
      if (smart) result = smart
    }
    setPending(null)

    if (result.intent === 'query_dues') {
      say(
        summary.length
          ? 'Top dues: ' + summary.slice(0, 3).map((r) => r.name + ' ' + r.balance + ' rupees').join(', ')
          : 'Nobody owes you anything right now.'
      )
    } else if (result.intent === 'unknown' || !result.amount) {
      say('Sorry, I did not understand. Please say it again.')
    } else if (!result.customer) {
      say('I could not find the customer name. Please say it again.')
    } else {
      setPending(result)
      const kind = result.intent === 'add_credit' ? 'credit' : 'payment'
      say(result.customer + ', ' + result.amount + ' rupees, ' + kind + '. Correct?')
    }
  }

  function confirm() {
    const type = pending.intent === 'add_credit' ? 'credit' : 'payment'
    const updated = addEntry(entries, pending.customer, type, pending.amount)
    setEntries(updated)
    say('Saved. ' + pending.customer + ' ' + type + ' of ' + pending.amount + ' rupees.')
    setPending(null)
    setSentence('')
  }

  function startListening() {
    if (listening) return
    if (!speechSupported()) {
      setMessage('Voice is not supported in this browser. Please use Chrome, or type below.')
      return
    }
    setMessage('Listening...')
    setListening(true)
    listen(
      lang,
      (text) => {
        setSentence(text)
        understand(text)
      },
      (kind) => {
        if (kind === 'silence') say('I did not hear anything. Please tap and speak.')
        else if (kind === 'denied') setMessage('Microphone is blocked. Allow it in the browser, or type below.')
        else if (kind === 'unsupported') setMessage('Voice is not supported here. Please type below.')
        else say('It is noisy. Please say that again.')
      },
      () => setListening(false)
    )
  }

  const button = { fontSize: 18, padding: 12, marginRight: 8 }
  const card = { padding: 12, marginBottom: 8, border: '1px solid #ccc', borderRadius: 8 }

  const rows = summary.map((row) => (
    <li key={row.name} style={card}>
      <strong>{row.name}</strong> owes ₹{row.balance}
      <br />
      <small>Unpaid for {row.oldestDays} days</small>
                              <ReminderBox row={row} lang={lang} onSent={recordSent} phones={phones} onPhone={setPhoneFor} />
    </li>
  ))

  const chips = LANGUAGES.map((l) => (
    <button
      key={l.code}
      onClick={() => setLang(l.code)}
      style={{
        fontSize: 16,
        padding: '8px 12px',
        marginRight: 6,
        marginBottom: 6,
        background: lang === l.code ? '#1f2a55' : '#fff',
        color: lang === l.code ? '#fff' : '#1f2a55',
        border: '1px solid #1f2a55',
        borderRadius: 20,
      }}
    >
      {l.label}
    </button>
  ))

  return (
    <main className="app" style={{ padding: 24, fontFamily: 'sans-serif', maxWidth: 480, margin: '0 auto' }}>
            <Welcome />
      <h1>Sunwai</h1>
      <p>Your voice keeps the books. Your books win the hearing.</p>

      <div>{chips}</div>
                               <VoiceMode summary={summary} lang={lang} onSent={recordSent} phones={phones} allNames={[...new Set(entries.map((e) => e.customer))]} onPhone={setPhoneFor} onAddEntry={(customer, type, amount) => setEntries((old) => addEntry(old, customer, type, amount))} />

      <button
        onClick={startListening}
        style={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          fontSize: 18,
          border: 'none',
          background: listening ? '#2e7d4f' : '#e8892b',
          color: '#fff',
          display: 'block',
          margin: '16px auto',
        }}
      >
        {listening ? 'Listening' : 'Tap to speak'}
      </button>

      <p>
        <small>Heard: {sentence || '...'}</small>
      </p>

      {pending && (
        <div style={{ padding: 12, margin: '12px 0', border: '2px solid orange', borderRadius: 8 }}>
          <strong>
            {pending.customer}, ₹{pending.amount}, {pending.intent === 'add_credit' ? 'credit' : 'payment'}. Correct?
          </strong>
          <br />
          <button onClick={confirm} style={button}>Yes</button>
          <button onClick={() => setPending(null)} style={button}>No</button>
        </div>
      )}

      {message && <p><strong>{message}</strong></p>}

      <div className="stat">
        <small>Total outstanding</small>
        <strong>₹{total}</strong>
      </div>
      <button onClick={() => setEntries(demoEntries())} style={button}>Try demo</button>

      <p style={{ marginTop: 16 }}>Or type it:</p>
      <input
        value={sentence}
        onChange={(e) => setSentence(e.target.value)}
        placeholder="Ramesh-ji ne 800 ka udhaar liya"
        style={{ fontSize: 18, padding: 12, width: '100%', boxSizing: 'border-box' }}
      />
      <button onClick={() => understand(sentence)} style={{ ...button, marginTop: 8 }}>
        Understand
      </button>

      <ul style={{ listStyle: 'none', padding: 0, marginTop: 16 }}>{rows}</ul>
            <h2>Sent reminders</h2>
      {log.length === 0 && <p>Nothing sent yet.</p>}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {log.map((item) => (
          <li key={item.id} style={card}>
            <strong>{item.customer}</strong> <small>{new Date(item.date).toLocaleString()}</small>
            <br />
            {item.text}
          </li>
        ))}
      </ul>
    </main>
  )
}