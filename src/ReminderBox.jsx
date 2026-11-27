import { useState } from 'react'
import { draftReminder, whatsappLink } from './reminder'
import { speak } from './speech'

export default function ReminderBox({ row }) {
  const [open, setOpen] = useState(false)
  const [tone, setTone] = useState('gentle')
  const [phone, setPhone] = useState('')

  const text = draftReminder(row.name, row.balance, row.oldestDays, tone)
  const phoneIsValid = /^\d{10}$/.test(phone)

  if (!open) {
    return <button onClick={() => setOpen(true)}>Send reminder</button>
  }

  return (
    <div>
      <p>{text}</p>
      <button onClick={() => speak(text, 'en-IN')}>Play</button>
      <button onClick={() => setTone(tone === 'gentle' ? 'firm' : 'gentle')}>
        Make it {tone === 'gentle' ? 'firmer' : 'gentler'}
      </button>
      <br />
      <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit phone number" />
      {phoneIsValid && <a href={whatsappLink(phone, text)} target="_blank">Open WhatsApp</a>}
    </div>
  )
}