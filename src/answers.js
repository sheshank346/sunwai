// answers.js: what Sunwai says back in voice-only mode, per language.

const SAYINGS = {
  'en-IN': {
    greeting: 'Sunwai is ready. Ask how much a customer owes. For example: how much does Sharma owe?',
    balance: (name, amount) => name + ' owes ' + amount + ' rupees.',
    noDues: (name) => name + ' has nothing pending, or I do not have that name.',
    again: 'I did not understand. Please say it again.',
  },
  'hi-IN': {
    greeting: 'सुनवाई तैयार है। पूछिए, जैसे: शर्मा जी का कितना बाकी है?',
    balance: (name, amount) => name + ' जी के ' + amount + ' रुपये बाकी हैं।',
    noDues: (name) => name + ' जी का कुछ बाकी नहीं है, या यह नाम मेरे पास नहीं है।',
    again: 'समझ नहीं आया। दोबारा बोलिए।',
  },
  'kn-IN': {
    greeting: 'ಸುನ್ವಾಯ್ ಸಿದ್ಧವಾಗಿದೆ. ಕೇಳಿ, ಉದಾಹರಣೆಗೆ: ಶರ್ಮಾ ಅವರಿಗೆ ಎಷ್ಟು ಬಾಕಿ ಇದೆ?',
    balance: (name, amount) => name + ' ಅವರಿಗೆ ' + amount + ' ರೂಪಾಯಿ ಬಾಕಿ ಇದೆ.',
    noDues: (name) => name + ' ಅವರಿಗೆ ಬಾಕಿ ಇಲ್ಲ, ಅಥವಾ ಆ ಹೆಸರು ನನ್ನ ಬಳಿ ಇಲ್ಲ.',
    again: 'ಅರ್ಥವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳಿ.',
  },
  'mr-IN': {
    greeting: 'सुनवाई तयार आहे. विचारा, उदा. शर्मा यांचे किती बाकी आहेत?',
    balance: (name, amount) => name + ' यांचे ' + amount + ' रुपये बाकी आहेत.',
    noDues: (name) => name + ' यांचे काही बाकी नाही, किंवा हे नाव माझ्याकडे नाही.',
    again: 'समजले नाही. पुन्हा सांगा.',
  },
}

export function sayings(lang) {
  return SAYINGS[lang] || SAYINGS['en-IN']
}

// Finds a customer who still owes money, ignoring upper or lower case.
export function findDue(summary, name) {
  if (!name) return null
  return summary.find((row) => row.name.toLowerCase() === name.toLowerCase()) || null
}
const OVERDUE = {
  'en-IN': {
    none: (d) => 'Nobody has dues older than ' + d + ' days.',
    some: (d, n) => n + ' customers have dues older than ' + d + ' days. ',
    item: (r) => r.name + ', ' + r.balance + ' rupees, ' + r.oldestDays + ' days. ',
  },
  'hi-IN': {
    none: (d) => d + ' दिन से पुराना किसी का कुछ बाकी नहीं है।',
    some: (d, n) => d + ' दिन से पुराने ' + n + ' लोगों के पैसे बाकी हैं। ',
    item: (r) => r.name + ' जी, ' + r.balance + ' रुपये, ' + r.oldestDays + ' दिन। ',
  },
  'kn-IN': {
    none: (d) => d + ' ದಿನಕ್ಕಿಂತ ಹಳೆಯ ಬಾಕಿ ಯಾರಿಗೂ ಇಲ್ಲ.',
    some: (d, n) => d + ' ದಿನಕ್ಕಿಂತ ಹಳೆಯ ಬಾಕಿ ' + n + ' ಜನರಿಗೆ ಇದೆ. ',
    item: (r) => r.name + ' ಅವರಿಗೆ ' + r.balance + ' ರೂಪಾಯಿ, ' + r.oldestDays + ' ದಿನ. ',
  },
  'mr-IN': {
    none: (d) => d + ' दिवसांपेक्षा जुने कोणाचे काही बाकी नाही.',
    some: (d, n) => d + ' दिवसांपेक्षा जुने ' + n + ' जणांचे पैसे बाकी आहेत. ',
    item: (r) => r.name + ', ' + r.balance + ' रुपये, ' + r.oldestDays + ' दिवस. ',
  },
}

export function overdueSaying(lang, days, rows) {
  const t = OVERDUE[lang] || OVERDUE['en-IN']
  const list = rows.filter((r) => r.oldestDays >= days)
  if (list.length === 0) return t.none(days)
  return t.some(days, list.length) + list.map(t.item).join('')
}
Object.assign(SAYINGS, {
  'ta-IN': {
    greeting: 'சுன்வாய் தயார். கேளுங்கள், உதாரணம்: சர்மாவுக்கு எவ்வளவு பாக்கி?',
    balance: (name, amount) => name + ' அவர்களுக்கு ' + amount + ' ரூபாய் பாக்கி உள்ளது.',
    noDues: (name) => name + ' அவர்களுக்கு பாக்கி இல்லை, அல்லது அந்தப் பெயர் என்னிடம் இல்லை.',
    again: 'புரியவில்லை. மீண்டும் சொல்லுங்கள்.',
  },
  'bn-IN': {
    greeting: 'সুনওয়াই প্রস্তুত। জিজ্ঞাসা করুন, যেমন: শর্মার কত বাকি আছে?',
    balance: (name, amount) => name + ' এর ' + amount + ' টাকা বাকি আছে।',
    noDues: (name) => name + ' এর কিছু বাকি নেই, অথবা এই নাম আমার কাছে নেই।',
    again: 'বুঝতে পারিনি। আবার বলুন।',
  },
})
Object.assign(OVERDUE, {
  'ta-IN': {
    none: (d) => d + ' நாட்களுக்கு மேல் பாக்கி யாருக்கும் இல்லை.',
    some: (d, n) => d + ' நாட்களுக்கு மேல் ' + n + ' பேருக்கு பாக்கி உள்ளது. ',
    item: (r) => r.name + ', ' + r.balance + ' ரூபாய், ' + r.oldestDays + ' நாட்கள். ',
  },
  'bn-IN': {
    none: (d) => d + ' দিনের বেশি পুরনো বাকি কারও নেই।',
    some: (d, n) => d + ' দিনের বেশি পুরনো বাকি ' + n + ' জনের আছে। ',
    item: (r) => r.name + ', ' + r.balance + ' টাকা, ' + r.oldestDays + ' দিন। ',
  },
})

const NUMSAY = {
  'en-IN': {
    askNumber: (n) => 'Say ' + n + "'s phone number.",
    confirm: (n, d) => n + "'s number is " + d + '. Save it?',
    saved: (n) => 'Saved ' + n + "'s number.",
    noName: 'Whose number? Please say the name too.',
    badNumber: 'I did not get ten digits. Please say the number again.',
  },
  'hi-IN': {
    askNumber: (n) => n + ' जी का नंबर बोलिए।',
    confirm: (n, d) => n + ' जी का नंबर ' + d + ' है। सेव कर दूँ?',
    saved: (n) => n + ' जी का नंबर सेव हो गया।',
    noName: 'किसका नंबर? नाम भी बोलिए।',
    badNumber: 'दस अंक नहीं सुनाई दिए। नंबर दोबारा बोलिए।',
  },
  'kn-IN': {
    askNumber: (n) => n + ' ಅವರ ಫೋನ್ ಸಂಖ್ಯೆ ಹೇಳಿ.',
    confirm: (n, d) => n + ' ಅವರ ಸಂಖ್ಯೆ ' + d + '. ಉಳಿಸಲಾ?',
    saved: (n) => n + ' ಅವರ ಸಂಖ್ಯೆ ಉಳಿಸಲಾಗಿದೆ.',
    noName: 'ಯಾರ ಸಂಖ್ಯೆ? ಹೆಸರನ್ನೂ ಹೇಳಿ.',
    badNumber: 'ಹತ್ತು ಅಂಕಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಹೇಳಿ.',
  },
  'mr-IN': {
    askNumber: (n) => n + ' यांचा फोन नंबर सांगा.',
    confirm: (n, d) => n + ' यांचा नंबर ' + d + ' आहे. सेव्ह करू का?',
    saved: (n) => n + ' यांचा नंबर सेव्ह झाला.',
    noName: 'कोणाचा नंबर? नावही सांगा.',
    badNumber: 'दहा अंक ऐकू आले नाहीत. पुन्हा सांगा.',
  },
  'ta-IN': {
    askNumber: (n) => n + ' அவர்களின் தொலைபேசி எண்ணைச் சொல்லுங்கள்.',
    confirm: (n, d) => n + ' அவர்களின் எண் ' + d + '. சேமிக்கவா?',
    saved: (n) => n + ' அவர்களின் எண் சேமிக்கப்பட்டது.',
    noName: 'யாருடைய எண்? பெயரையும் சொல்லுங்கள்.',
    badNumber: 'பத்து இலக்கங்கள் கேட்கவில்லை. மீண்டும் சொல்லுங்கள்.',
  },
  'bn-IN': {
    askNumber: (n) => n + ' এর ফোন নম্বর বলুন।',
    confirm: (n, d) => n + ' এর নম্বর ' + d + '। সেভ করব?',
    saved: (n) => n + ' এর নম্বর সেভ হয়েছে।',
    noName: 'কার নম্বর? নামও বলুন।',
    badNumber: 'দশটি সংখ্যা শুনতে পাইনি। আবার বলুন।',
  },
}

export function numsay(lang) {
  return NUMSAY[lang] || NUMSAY['en-IN']
}

const ENTRYSAY = {
  'en-IN': {
    confirm: (name, amount, type, date) => name + ', ' + amount + ' rupees, ' + (type === 'credit' ? 'credit' : 'payment') + ', ' + date + '. Correct?',
    saved: (name, amount, date) => 'Saved. ' + name + ', ' + amount + ' rupees, ' + date + '.',
  },
  'hi-IN': {
    confirm: (name, amount, type, date) => name + ' जी, ' + amount + ' रुपये, ' + (type === 'credit' ? 'उधार' : 'भुगतान') + ', ' + date + '। सही है?',
    saved: (name, amount, date) => 'सेव हो गया। ' + name + ' जी, ' + amount + ' रुपये, ' + date + '।',
  },
  'kn-IN': {
    confirm: (name, amount, type, date) => name + ' ಅವರು, ' + amount + ' ರೂಪಾಯಿ, ' + (type === 'credit' ? 'ಸಾಲ' : 'ಪಾವತಿ') + ', ' + date + '. ಸರಿಯಾ?',
    saved: (name, amount, date) => 'ಉಳಿಸಲಾಗಿದೆ. ' + name + ' ಅವರು, ' + amount + ' ರೂಪಾಯಿ, ' + date + '.',
  },
  'mr-IN': {
    confirm: (name, amount, type, date) => name + ', ' + amount + ' रुपये, ' + (type === 'credit' ? 'उधार' : 'भरणा') + ', ' + date + '. बरोबर आहे का?',
    saved: (name, amount, date) => 'सेव्ह झाले. ' + name + ', ' + amount + ' रुपये, ' + date + '.',
  },
  'ta-IN': {
    confirm: (name, amount, type, date) => name + ', ' + amount + ' ரூபாய், ' + (type === 'credit' ? 'கடன்' : 'பணம் செலுத்தல்') + ', ' + date + '. சரியா?',
    saved: (name, amount, date) => 'சேமிக்கப்பட்டது. ' + name + ', ' + amount + ' ரூபாய், ' + date + '.',
  },
  'bn-IN': {
    confirm: (name, amount, type, date) => name + ', ' + amount + ' টাকা, ' + (type === 'credit' ? 'ধার' : 'পরিশোধ') + ', ' + date + '। ঠিক আছে?',
    saved: (name, amount, date) => 'সেভ হয়েছে। ' + name + ', ' + amount + ' টাকা, ' + date + '।',
  },
}

export function entrysay(lang) {
  return ENTRYSAY[lang] || ENTRYSAY['en-IN']
}

export function spokenDate(lang) {
  try {
    return new Date().toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return new Date().toDateString()
  }
}
const CLARIFY = {
  'en-IN': (name, amount) => name + ', ' + amount + ' rupees. Is this credit, or a payment?',
  'hi-IN': (name, amount) => name + ' जी, ' + amount + ' रुपये। यह उधार है या भुगतान?',
  'kn-IN': (name, amount) => name + ' ಅವರು, ' + amount + ' ರೂಪಾಯಿ. ಇದು ಸಾಲವೇ ಅಥವಾ ಪಾವತಿಯೇ?',
  'mr-IN': (name, amount) => name + ', ' + amount + ' रुपये. हे उधार आहे की भरणा?',
  'ta-IN': (name, amount) => name + ', ' + amount + ' ரூபாய். இது கடனா அல்லது செலுத்தலா?',
  'bn-IN': (name, amount) => name + ', ' + amount + ' টাকা। এটা ধার নাকি পরিশোধ?',
}

export function clarifysay(lang) {
  return CLARIFY[lang] || CLARIFY['en-IN']
}
const CLOSING = {
  'en-IN': 'Sunwai is always at your service.',
  'hi-IN': 'सुनवाई हमेशा आपकी सेवा में।',
  'kn-IN': 'ಸುನ್ವಾಯ್ ಯಾವಾಗಲೂ ನಿಮ್ಮ ಸೇವೆಯಲ್ಲಿ.',
  'mr-IN': 'सुनवाई नेहमी तुमच्या सेवेत.',
  'ta-IN': 'சுன்வாய் எப்போதும் உங்கள் சேவையில்.',
  'bn-IN': 'সুনওয়াই সবসময় আপনার সেবায়।',
}

export function closingsay(lang) {
  return CLOSING[lang] || CLOSING['en-IN']
}