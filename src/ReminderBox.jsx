import { useState } from 'react'
import { draftReminder, whatsappLink, phrases } from './reminder'
import { speak, speakThen, listen, hasVoice } from './speech'
import { parseYesNo } from './parser'

export default function ReminderBox({ row, lang, onSent, phones = {}, onPhone = () => {} }) {
  const [open, setOpen] = useState(false)
  const [tone, setTone] = useState('gentle')
  const phone = phones[row.name] || ''

    const text = draftReminder(row.name, row.balance, row.oldestDays, tone, lang)
  const phoneIsValid = /^\d{10}$/.test(phone)
    const [approved, setApproved] = useState(false)

   function readAndAsk() {
    const p = phrases(lang)
    if (!phoneIsValid) {
      speak(p.needPhone, lang)
      return
    }
    speakThen(text + ' ' + p.ask, lang, () => {
      listen(
        lang,
        (heard) => {
          const answer = parseYesNo(heard)
          if (answer === 'yes') {
            setApproved(true)
                        onSent(row.name, text, lang)
            speak(p.opening, lang)
            window.open(whatsappLink(phone, text), '_blank')
          } else if (answer === 'no') {
            speak(p.cancelled, lang)
          } else {
            speak(p.again, lang)
          }
        },
        () => speak(p.silence, lang),
        () => {}
      )
    })
  }

  if (!open) {
    return <button onClick={() => setOpen(true)}>Send reminder</button>
  }

  return (
    <div>
      <p>{text}</p>
                 <button onClick={() => hasVoice(lang) ? speak(text, lang) : speak('Voice is not available for this language. Please read the message on screen.', 'en-IN')}>Play</button>
            <button onClick={readAndAsk}>Read and ask</button>
      {approved && <p><strong>Approved by voice. Tap Open WhatsApp below if it did not open.</strong></p>}
      <button onClick={() => setTone(tone === 'gentle' ? 'firm' : 'gentle')}>
        Make it {tone === 'gentle' ? 'firmer' : 'gentler'}
      </button>
      <br />
            <input value={phone} onChange={(e) => onPhone(row.name, e.target.value)} placeholder="Phone number (saved for this customer)" />
      {phoneIsValid && (
        <a href={whatsappLink(phone, text)} target="_blank" onClick={() => onSent(row.name, text, lang)}>
          Open WhatsApp
        </a>
      )}
    </div>
  )
}