// smart.js: optional "smart mode". Used only when the rules did not understand
// a sentence AND a key is set in .env. Without a key, the app works as before.

const KEY = import.meta.env.VITE_GROQ_KEY

const INSTRUCTIONS =
  'You read short sentences from Indian shopkeepers about credit. The sentence may be in any ' +
  'Indian language, in native script or English letters, or mixed. Reply with JSON only: ' +
  '{"intent": "add_credit" or "add_payment" or "query_dues" or "unknown", ' +
  '"customer": the customer name written in English letters, or null, ' +
  '"amount": a number in rupees, or null}. Never invent a name or an amount.'

export function smartModeOn() {
  return Boolean(KEY)
}

export async function smartParse(sentence) {
  if (!KEY) return null
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: INSTRUCTIONS },
          { role: 'user', content: sentence },
        ],
      }),
    })
    const data = await response.json()
    const result = JSON.parse(data.choices[0].message.content)
    const okIntent = ['add_credit', 'add_payment', 'query_dues'].includes(result.intent)
    if (!okIntent) return null
    return { intent: result.intent, customer: result.customer, amount: Number(result.amount) || null }
  } catch {
    return null
  }
}