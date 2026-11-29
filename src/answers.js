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