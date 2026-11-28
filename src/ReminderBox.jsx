import { useState } from 'react'
import { draftReminder, whatsappLink } from './reminder'
import { speak, speakThen, listen } from './speech'
import { parseYesNo } from './parser'

export default function ReminderBox({ row, lang }) {
  const [open, setOpen] = useState(false)
  const [tone, setTone] = useState('gentle')
  const [phone, setPhone] = useState('')

    const text = draftReminder(row.name, row.balance, row.oldestDays, tone, lang)
  const phoneIsValid = /^\d{10}$/.test(phone)
    const [approved, setApproved] = useState(false)

  function readAndAsk() {
    if (!phoneIsValid) {
      speak('Pehle phone number daaliye.', 'hi-IN')
      return
    }
    speakThen(text + '. Kya ye bhej du?', 'hi-IN', () => {
      listen(
        'hi-IN',
        (heard) => {
          const answer = parseYesNo(heard)
          if (answer === 'yes') {
            setApproved(true)
            speak('Theek hai, WhatsApp khol raha hoon.', 'hi-IN')
            window.open(whatsappLink(phone, text), '_blank')
          } else if (answer === 'no') {
            speak('Theek hai, nahi bhej raha.', 'hi-IN')
          } else {
            speak('Samajh nahi aaya. Dobara boliye.', 'hi-IN')
          }
        },
        () => speak('Kuch sunai nahi diya.', 'hi-IN'),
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
           <button onClick={() => speak(text, lang)}>Play</button>
            <button onClick={readAndAsk}>Read and ask</button>
      {approved && <p><strong>Approved by voice. Tap Open WhatsApp below if it did not open.</strong></p>}
      <button onClick={() => setTone(tone === 'gentle' ? 'firm' : 'gentle')}>
        Make it {tone === 'gentle' ? 'firmer' : 'gentler'}
      </button>
      <br />
      <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit phone number" />
      {phoneIsValid && <a href={whatsappLink(phone, text)} target="_blank">Open WhatsApp</a>}
    </div>
  )
}