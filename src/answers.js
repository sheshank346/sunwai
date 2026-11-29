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