// names.js: maps names written in Hindi letters to the ledger's names.

const KNOWN_NAMES = {
  'शर्मा': 'Sharma',
  'रमेश': 'Ramesh',
  'मीना': 'Meena',
  'राकेश': 'Rakesh',
    'ಶರ್ಮಾ': 'Sharma',
  'ರಮೇಶ್': 'Ramesh',
}

export function normalizeName(name) {
  return KNOWN_NAMES[name] || name
}