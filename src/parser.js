// parser.js: turns a spoken sentence into { intent, customer, amount }.
// Rule-based, so it needs no AI key.
import { normalizeName, nameFromWord } from './names'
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
  const wantsReminder = words.some((w) => ASK_REMIND.includes(w.toLowerCase()) || w.startsWith('ನೆನಪ'))
  if (!wantsReminder) return []
  const found = []
  for (const w of words) {
    const guess = nameFromWord(w) || normalizeName(cleanName(w)) || ''
    const match = names.find((n) => n.toLowerCase() === guess.toLowerCase())
    if (match && !found.includes(match)) found.push(match)
  }
  return found
}
// Marathi words, added to the existing lists.
Object.assign(NUMBER_WORDS, {
  दोन: 2, पाच: 5, सहा: 6, नऊ: 9, दहा: 10, वीस: 20, तीस: 30, चाळीस: 40, साठ: 60,
  दोनशे: 200, तीनशे: 300, चारशे: 400, पाचशे: 500, सहाशे: 600, सातशे: 700, आठशे: 800, नऊशे: 900,
})
HUNDRED.push('शंभर', 'शे')
PAYMENT_WORDS.push('दिले', 'दिलेत', 'दिल', 'परत', 'भरले')
CREDIT_WORDS.push('घेतले', 'घेतलं', 'उधारी')
QUERY_WORDS.push('कोणाचे', 'कोणाकडे')
YES_WORDS.push('हो', 'पाठवा', 'द्या', 'दे')
NO_WORDS.push('नको', 'नाही', 'नका')
ASK_REMIND.push('आठवण', 'आठवण', 'करून')
DAY_WORDS.push('दिवसांपासून', 'दिवसांपेक्षा')

// Tamil and Bengali words, added to the existing lists.
Object.assign(NUMBER_WORDS, {
  ஒன்று: 1, இரண்டு: 2, மூன்று: 3, நான்கு: 4, ஐந்து: 5, ஆறு: 6, ஏழு: 7, எட்டு: 8, ஒன்பது: 9, பத்து: 10,
  இருபது: 20, முப்பது: 30, நாற்பது: 40, ஐம்பது: 50, அறுபது: 60, தொண்ணூறு: 90,
  இருநூறு: 200, முந்நூறு: 300, நானூறு: 400, ஐந்நூறு: 500, அறுநூறு: 600, எழுநூறு: 700, எண்ணூறு: 800,
  এক: 1, দুই: 2, তিন: 3, চার: 4, পাঁচ: 5, ছয়: 6, সাত: 7, আট: 8, নয়: 9, দশ: 10,
  কুড়ি: 20, ত্রিশ: 30, চল্লিশ: 40, পঞ্চাশ: 50, ষাট: 60, নব্বই: 90,
  দুইশো: 200, তিনশো: 300, চারশো: 400, পাঁচশো: 500, ছয়শো: 600, সাতশো: 700, আটশো: 800, নয়শো: 900,
})
HUNDRED.push('நூறு', 'শো', 'একশো')
THOUSAND.push('ஆயிரம்', 'হাজার')
PAYMENT_WORDS.push('கொடுத்தார்', 'கொடுத்தேன்', 'செலுத்தினார்', 'திருப்பி', 'দিয়েছেন', 'দিয়েছে', 'দিল', 'ফেরত', 'শোধ')
CREDIT_WORDS.push('கடன்', 'வாங்கினார்', 'ধার', 'নিয়েছেন')
YES_WORDS.push('சரி', 'ஆம்', 'அனுப்பு', 'அனுப்புங்கள்', 'ঠিক', 'হ্যাঁ', 'হাঁ', 'পাঠান', 'পাঠাও')
NO_WORDS.push('இல்லை', 'வேண்டாம்', 'থাক', 'না')
ASK_REMIND.push('நினைவூட்டு', 'நினைவூட்டுங்கள்', 'நினைவூட்டவும்', 'মনে', 'করিয়ে')
HOWMUCH_WORDS.push('எவ்வளவு', 'பாக்கி', 'কত', 'বাকি')
DAY_WORDS.push('நாட்களாக', 'நாட்கள்', 'நாள்', 'நாட்களுக்கு', 'দিন', 'দিনের')
export function parseHowMuchAny(sentence, names) {
  const words = sentence.trim().split(/\s+/)
  if (!words.some((w) => HOWMUCH_WORDS.includes(w.toLowerCase()))) return null
  for (const w of words) {
    const fromList = nameFromWord(w)
    if (fromList) return fromList
    const guess = normalizeName(cleanName(w)) || ''
    const match = (names || []).find((n) => n.toLowerCase() === guess.toLowerCase())
    if (match) return match
  }
  return null
}
HOWMUCH_WORDS.push('शिल्लक', 'येणे', 'देणे', 'எவ்ளோ', 'நிலுவை', 'பாக்கி', 'எவ்வளவு')
const DIGIT_SETS = ['०१२३४५६७८९', '೦೧೨೩೪೫೬೭೮೯', '௦௧௨௩௪௫௬௭௮௯', '০১২৩৪৫৬৭৮৯']

export function digitsOnly(text) {
  let out = ''
  for (const ch of text) {
    if (/[0-9]/.test(ch)) {
      out += ch
      continue
    }
    for (const set of DIGIT_SETS) {
      const i = set.indexOf(ch)
      if (i >= 0) out += String(i)
    }
  }
  return out
}

const NUMBER_WORD_LIST = ['number', 'नंबर', 'नम्बर', 'ನಂಬರ್', 'ನಂಬರ', 'எண்', 'நம்பர்', 'নম্বর']

export function parsePhoneNote(sentence, names) {
  const words = sentence.split(/\s+/)
  const hasNumberWord = words.some((w) => NUMBER_WORD_LIST.includes(w.toLowerCase()))
  const digits = digitsOnly(sentence)
  const phone = digits.length >= 10 ? digits.slice(-10) : null
  if (!hasNumberWord && !phone) return null
  let name = null
  for (const w of words) {
    const fromList = nameFromWord(w)
    if (fromList) {
      name = fromList
      break
    }
    const guess = normalizeName(cleanName(w)) || ''
    const match = (names || []).find((n) => n.toLowerCase() === guess.toLowerCase())
    if (match) {
      name = match
      break
    }
  }
  return { name, phone }
}
NUMBER_WORD_LIST.push('ನಂಬರ್', 'ನಂಬರ', 'ನಂಬರನ್ನು', 'ನಂಬರ್‌ನ್ನು', 'ಸಂಖ್ಯೆ', 'ಸಂಖ್ಯೆಯನ್ನು', 'ಫೋನ್', 'ಮೊಬೈಲ್')
ASK_REMIND.push('ನೆನಪಿಸು', 'ನೆನಪಿಸಿ', 'ನೆನಪಿಸಬೇಕು', 'ನೆನಪು', 'ಹೇಳು')
YES_WORDS.push('ಹೌದು', 'ಸರಿ', 'ಉಳಿಸು', 'ಉಳಿಸಿ', 'ಕಳುಹಿಸು', 'ಕಳಿಸು', 'ಆಯಿತು', 'ಒಕೆ')
NO_WORDS.push('ಇಲ್ಲ', 'ಬೇಡ', 'ಬೇಡಿ')
// Digit words for all six languages (plus Roman spellings).
const DIGIT_WORDS = {
  0: ['zero', 'shunya', 'शून्य', 'सिफर', 'ಸೊನ್ನೆ', 'பூஜ்ஜியம்', 'শূন্য'],
  1: ['one', 'ek', 'एक', 'ಒಂದು', 'ஒன்று', 'এক'],
  2: ['two', 'do', 'don', 'दो', 'दोन', 'ಎರಡು', 'இரண்டு', 'দুই'],
  3: ['three', 'teen', 'तीन', 'ಮೂರು', 'மூன்று', 'তিন'],
  4: ['four', 'char', 'chaar', 'चार', 'ನಾಲ್ಕು', 'நான்கு', 'চার'],
  5: ['five', 'paanch', 'panch', 'pach', 'पांच', 'पाँच', 'पाच', 'ಐದು', 'ஐந்து', 'পাঁচ'],
  6: ['six', 'chhe', 'che', 'saha', 'छह', 'छः', 'छे', 'सहा', 'ಆರು', 'ஆறு', 'ছয়'],
  7: ['seven', 'saat', 'sat', 'सात', 'ಏಳು', 'ஏழு', 'সাত'],
  8: ['eight', 'aath', 'ath', 'आठ', 'ಎಂಟು', 'எட்டு', 'আট'],
  9: ['nine', 'nau', 'nav', 'नौ', 'नऊ', 'ಒಂಬತ್ತು', 'ஒன்பது', 'নয়'],
}

export function digitsFromSpeech(text) {
  let out = ''
  for (const raw of text.split(/\s+/)) {
    const w = raw.toLowerCase().replace(/[.,?!।]+$/g, '')
    let found = null
    for (const d of Object.keys(DIGIT_WORDS)) {
      if (DIGIT_WORDS[d].includes(w)) found = d
    }
    out += found !== null ? found : digitsOnly(w)
  }
  return out
}

NUMBER_WORD_LIST.push(
  'phone', 'mobile', 'note', 'save',
  'फोन', 'मोबाइल', 'नोट', 'सेव', 'नंबरला', 'नंबर्',
  'ನೋಟ್', 'ಸೇವ್', 'ಮೊಬೈಲ್', 'ಫೋನ್',
  'எண்ணை', 'தொலைபேசி', 'எண்ணைக்', 'நோட்', 'போன்',
  'নম্বরটা', 'নম্বরটি', 'ফোন', 'মোবাইল', 'নোট', 'সেভ'
)
YES_WORDS.push('सेव', 'ठीक', 'हाँ', 'ಹೌದು', 'ಸರಿ', 'ಉಳಿಸು', 'ಆಯಿತು', 'ஆம்', 'சரி', 'சேமி', 'হ্যাঁ', 'ঠিক', 'সেভ')
NO_WORDS.push('नहीं', 'नाही', 'नको', 'ಇಲ್ಲ', 'ಬೇಡ', 'இல்லை', 'வேண்டாம்', 'না', 'থাক')

export function parsePhoneRequest(sentence, names) {
  const words = sentence.split(/\s+/).map((w) => w.toLowerCase().replace(/[.,?!।]+$/g, ''))
  const hasNumberWord = words.some((w) => NUMBER_WORD_LIST.includes(w))
  const digits = digitsFromSpeech(sentence)
  const phone = digits.length >= 10 ? digits.slice(-10) : null
  if (!hasNumberWord && !phone) return null
  let name = null
  for (const w of words) {
    const fromList = nameFromWord(w)
    if (fromList) {
      name = fromList
      break
    }
    const guess = normalizeName(cleanName(w)) || ''
    const match = (names || []).find((n) => n.toLowerCase() === guess.toLowerCase())
    if (match) {
      name = match
      break
    }
  }
  return { name, phone }
}
CREDIT_WORDS.push(
  'उधार', 'उधारी', 'लिए', 'उसने',
  'घेतले', 'घेतलेत', 'उधारीत',
  'ಸಾಲ', 'ತೆಗೆದುಕೊಂಡರು', 'ತೆಗೆದುಕೊಂಡ', 'ಪಡೆದರು',
  'கடன்', 'வாங்கினார்', 'வாங்கினாங்க',
  'ধার', 'নিয়েছেন', 'নিয়েছে', 'বাকিতে', 'credit', 'udhaar'
)
PAYMENT_WORDS.push(
  'भुगतान', 'पेमेंट', 'चुकाए', 'चुकाया', 'दिए', 'दिये',
  'दिले', 'दिलेत', 'भरले', 'भरलेत', 'भरणा',
  'ಕೊಟ್ಟರು', 'ಕೊಟ್ಟ', 'ಕಟ್ಟಿದರು', 'ಪಾವತಿ', 'ವಾಪಸ್',
  'கொடுத்தார்', 'செலுத்தினார்', 'செலுத்தல்', 'திருப்பி',
  'দিয়েছেন', 'দিয়েছে', 'শোধ', 'ফেরত', 'পরিশোধ', 'payment'
)
const REMIND_STEMS = ['yaad', 'dila', 'remind', 'याद', 'दिला', 'आठवण', 'ನೆನಪ', 'நினைவூட்', 'மனதில்', 'মনে', 'করিয়ে']

export function wantsReminder(sentence) {
  const words = sentence.toLowerCase().split(/\s+/)
  return words.some((w) => ASK_REMIND.includes(w) || REMIND_STEMS.some((st) => w.startsWith(st)))
}

const THANKS_WORDS = [
  'thanks', 'thank', 'thankyou', 'ok', 'okay', 'bye', 'shukriya', 'dhanyavad',
  'शुक्रिया', 'धन्यवाद', 'थैंक्स', 'थैंक', 'थैंक्यू', 'ठीक', 'ओके', 'आभार', 'थँक्यू',
  'ಧನ್ಯವಾದ', 'ಧನ್ಯವಾದಗಳು', 'ಥ್ಯಾಂಕ್ಸ್', 'ಥ್ಯಾಂಕ್ಯೂ', 'ಸರಿ', 'ಒಕೆ',
  'நன்றி', 'நன்றிகள்', 'தேங்க்ஸ்', 'சரி', 'ஓகே',
  'ধন্যবাদ', 'থ্যাংক', 'থ্যাঙ্কস', 'ঠিক', 'ওকে',
]






export function isThanks(sentence) {
  const words = sentence
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[.,?!।]+$/g, ''))
    .filter(Boolean)
  return words.length > 0 && words.length <= 4 && words.some((w) => THANKS_WORDS.includes(w))
}