// parser.js: turns a spoken sentence into { intent, customer, amount }.
// Rule-based, so it needs no AI key.
import { normalizeName } from './names'
const NUMBER_WORDS = {
  ek: 1, one: 1, do: 2, two: 2, teen: 3, three: 3, char: 4, four: 4,
  paanch: 5, panch: 5, five: 5, chhe: 6, six: 6, saat: 7, seven: 7,
  aath: 8, eight: 8, nau: 9, nine: 9, das: 10, ten: 10,
  bees: 20, twenty: 20, pachas: 50, fifty: 50,
    एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5, छह: 6, सात: 7, आठ: 8, नौ: 9, दस: 10, बीस: 20, पचास: 50,  ಒಂದು: 1, ಎರಡು: 2, ಮೂರು: 3, ನಾಲ್ಕು: 4, ಐದು: 5, ಆರು: 6, ಏಳು: 7, ಎಂಟು: 8, ಒಂಬತ್ತು: 9, ಹತ್ತು: 10,
  ಹದಿನೈದು: 15, ಇಪ್ಪತ್ತು: 20, ಮೂವತ್ತು: 30, ನಲವತ್ತು: 40, ಐವತ್ತು: 50, ಅರವತ್ತು: 60, ತೊಂಬತ್ತು: 90,
  ಇನ್ನೂರು: 200, ಇನ್ನೂರ್: 200, ಮುನ್ನೂರು: 300, ಮುನ್ನೂರ್: 300, ನಾನೂರು: 400, ನಾನೂರ್: 400, ಐನೂರು: 500, ಐನೂರ್: 500,
}
 
const HUNDRED = ['sau', 'hundred', 'सौ']
const THOUSAND = ['hazaar', 'hazar', 'thousand']

const PAYMENT_WORDS = ['wapas', 'paid', 'payment', 'returned', 'diye', 'dia', 'diya', 'chukaya', 'दिए', 'दिये', 'दिया', 'वापस', 'ಕೊಟ್ಟ']
const CREDIT_WORDS = ['udhaar', 'udhar', 'credit', 'liya', 'borrowed', 'loan', 'उधार', 'लिया', 'ಸಾಲ']
const QUERY_WORDS = ['who owes', 'kisko', 'kitna dena', 'dues', 'outstanding']

function hasAny(text, words) {
  return words.some((w) => text.includes(w))
}

export function parseAmount(text) {
  const digits = text.match(/\d+/)
  if (digits) return Number(digits[0])

  let total = 0
  let current = 0
  for (const word of text.split(/\s+/)) {
    if (NUMBER_WORDS[word] !== undefined) {
      current += NUMBER_WORDS[word]
    } else if (HUNDRED.includes(word)) {
      current = (current || 1) * 100
    } else if (THOUSAND.includes(word)) {
      total += (current || 1) * 1000
      current = 0
    }
  }
  return total + current || null
}

function cleanName(raw) {
    const name = raw.replace(/-?ji$/i, '').replace(/[^\p{L}\p{M}]/gu, '')
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : null
}

export function parseCustomer(text) {
  const words = text.split(/\s+/)
  // Hindi style: "Ramesh-ji ne ..." or "Ramesh ko ..."
    const pivot = words.findIndex((w) => ['ne', 'ko', 'ने', 'को'].includes(w))
  if (pivot > 0) {
    let before = words[pivot - 1]
    if (before === 'ji' && pivot > 1) before = words[pivot - 2]
    return cleanName(before)
  }
  // English style: "paid by Sharma", "credit to Ramesh"
  const marker = words.findIndex((w) => ['to', 'from', 'by', 'for'].includes(w))
  if (marker >= 0 && words[marker + 1]) return cleanName(words[marker + 1])
    return cleanName(words[0])
}

export function parseSentence(sentence) {
  const text = sentence.toLowerCase().trim()
  const amount = parseAmount(text)
  const customer = normalizeName(parseCustomer(text))

  let intent = 'unknown'
  if (hasAny(text, QUERY_WORDS)) intent = 'query_dues'
  else if (amount && hasAny(text, PAYMENT_WORDS)) intent = 'add_payment'
  else if (amount && hasAny(text, CREDIT_WORDS)) intent = 'add_credit'

  return { intent, customer, amount }
}
const YES_WORDS = ['yes', 'ok', 'okay', 'haan', 'thik', 'theek', 'bhej', 'bhejdo', 'sari', 'khalsu', 'houdu',
  'ठीक', 'हाँ', 'हां', 'भेज', 'ಸರಿ', 'ಹೌದು', 'ಕಳುಹಿಸು', 'ಕಳಿಸು', 'पाठवून', 'पाठव']
const NO_WORDS = ['no', 'nahi', 'nahin', 'mat', 'illa', 'nako', 'नहीं', 'नही', 'नाही', 'मत', 'नको', 'ಇಲ್ಲ']

export function parseYesNo(sentence) {
  const words = sentence.toLowerCase().split(/\s+/)
  if (words.some((w) => NO_WORDS.includes(w))) return 'no'
  if (words.some((w) => YES_WORDS.includes(w))) return 'yes'
  return null
}
const READ_WORDS = ['padhke', 'padhkar', 'padh', 'sunao', 'suna', 'odi', 'helu', 'vachun', 'sang',
  'पढ़के', 'पढ़कर', 'पढ़', 'सुनाओ', 'सुना', 'ಓದಿ', 'ಹೇಳು', 'वाचून', 'सांग']
const REMIND_WORDS = ['yaad', 'dilado', 'dila', 'dilao', 'याद', 'दिला', 'दिलाओ',
  'ನೆನಪು', 'ನೆನಪಿಸು', 'ನೆನಪಿಸಿ', 'आठवण']

export function parseCommand(sentence) {
  const words = sentence.toLowerCase().split(/\s+/)
  if (words.some((w) => REMIND_WORDS.includes(w))) return 'remind'
  if (words.some((w) => READ_WORDS.includes(w))) return 'read'
  return null
}
const HOWMUCH_WORDS = ['kitna', 'kitne', 'bacha', 'baaki', 'baki', 'balance', 'owes',
  'कितना', 'कितने', 'बचा', 'बाकी', 'ಎಷ್ಟು', 'ಬಾಕಿ', 'किती']

export function parseHowMuch(sentence) {
  const words = sentence.trim().split(/\s+/)
  if (!words.some((w) => HOWMUCH_WORDS.includes(w.toLowerCase()))) return null
  return normalizeName(cleanName(words[0]))
}
const DAY_WORDS = ['din', 'dino', 'days', 'day', 'दिन', 'दिनों', 'ದಿನ', 'ದಿನಗಳ', 'ದಿನಗಳಿಂದ', 'दिवस', 'दिवसांपासून']

export function parseOverdue(sentence) {
  const words = sentence.toLowerCase().split(/\s+/)
  const at = words.findIndex((w) => DAY_WORDS.includes(w) || w.startsWith('ದಿನ'))
  if (at < 1) return null
  return parseAmount(words[at - 1]) || null
}
const ASK_REMIND = ['yaad', 'dila', 'dilado', 'dilao', 'dilana', 'याद', 'दिला', 'दिलाओ',
  'ನೆನಪು', 'ನೆನಪಿಸು', 'ನೆನಪಿಸಿ', 'आठवण']

export function parseRemindList(sentence, names) {
  const words = sentence.split(/\s+/)
  const wantsReminder = words.some((w) => ASK_REMIND.includes(w.toLowerCase()))
  if (!wantsReminder) return []
  const found = []
  for (const w of words) {
    const guess = normalizeName(cleanName(w)) || ''
    const match = names.find((n) => n.toLowerCase() === guess.toLowerCase())
    if (match && !found.includes(match)) found.push(match)
  }
  return found
}