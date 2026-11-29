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