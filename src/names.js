// names.js: maps names written in Hindi letters to the ledger's names.

const KNOWN_NAMES = {
  'शर्मा': 'Sharma',
  'रमेश': 'Ramesh',
  'मीना': 'Meena',
  'राकेश': 'Rakesh',
    'सुरेश': 'Suresh',
  'अनीता': 'Anita',
  'कविता': 'Kavita',
  'लक्ष्मी': 'Lakshmi',
  'इमरान': 'Imran',
  'ಸುರೇಶ್': 'Suresh',
  'ಅನಿತಾ': 'Anita',
  'ಕವಿತಾ': 'Kavita',
  'ಲಕ್ಷ್ಮಿ': 'Lakshmi',
  'ಇಮ್ರಾನ್': 'Imran',
  'ಮೀನಾ': 'Meena',
    'ಶರ್ಮಾ': 'Sharma',
  'ರಮೇಶ್': 'Ramesh',
    'ರಮೇಶ': 'Ramesh',
  'ಶರ್ಮ': 'Sharma',
}

export function normalizeName(name) {
  return KNOWN_NAMES[name] || name
}
export function nameFromWord(word) {
  const keys = Object.keys(KNOWN_NAMES)
  const hit = keys.find((k) => word.startsWith(k))
  return hit ? KNOWN_NAMES[hit] : null
}
Object.assign(KNOWN_NAMES, {
  'ஷர்மா': 'Sharma', 'சர்மா': 'Sharma', 'ரமேஷ்': 'Ramesh', 'மீனா': 'Meena', 'சுரேஷ்': 'Suresh',
  'அனிதா': 'Anita', 'கவிதா': 'Kavita', 'லட்சுமி': 'Lakshmi', 'இம்ரான்': 'Imran',
  'শর্মা': 'Sharma', 'রমেশ': 'Ramesh', 'মীনা': 'Meena', 'সুরেশ': 'Suresh',
  'অনিতা': 'Anita', 'কবিতা': 'Kavita', 'লক্ষ্মী': 'Lakshmi', 'ইমরান': 'Imran',
})
Object.assign(KNOWN_NAMES, {
  'ஷர்மா': 'Sharma', 'சர்மா': 'Sharma', 'ரமேஷ்': 'Ramesh', 'மீனா': 'Meena', 'சுரேஷ்': 'Suresh',
  'அனிதா': 'Anita', 'கவிதா': 'Kavita', 'லட்சுமி': 'Lakshmi', 'இம்ரான்': 'Imran',
  'শর্মা': 'Sharma', 'রমেশ': 'Ramesh', 'মীনা': 'Meena', 'সুরেশ': 'Suresh',
  'অনিতা': 'Anita', 'কবিতা': 'Kavita', 'লক্ষ্মী': 'Lakshmi', 'ইমরান': 'Imran',
})
Object.assign(KNOWN_NAMES, {
  'ரமேஷ': 'Ramesh', 'சுரேஷ': 'Suresh', 'லக்ஷ்மி': 'Lakshmi', 'இம்ரான்': 'Imran', 'ஷர்மா': 'Sharma',
  'अनिता': 'Anita', 'इम्रान': 'Imran', 'मिना': 'Meena', 'शर्मा': 'Sharma', 'रमेश': 'Ramesh',
  'सुरेश': 'Suresh', 'कविता': 'Kavita', 'लक्ष्मी': 'Lakshmi',
})