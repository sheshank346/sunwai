// ledger.js: the ledger logic for Sunwai.
// An entry looks like: { id, customer, type: 'credit' or 'payment', amount, date }

const STORAGE_KEY = 'sunwai-entries'

export function loadEntries() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export function saveEntries(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // If storage is blocked, the app still works for this visit.
  }
}

export function addEntry(entries, customer, type, amount, date = new Date().toISOString()) {
  const entry = { id: Date.now() + Math.random(), customer, type, amount, date }
  return [...entries, entry]
}

export function getBalance(entries, customer) {
  return entries
    .filter((e) => e.customer === customer)
    .reduce((sum, e) => (e.type === 'credit' ? sum + e.amount : sum - e.amount), 0)
}

export function daysSince(dateString) {
  const ms = Date.now() - new Date(dateString).getTime()
  return Math.floor(ms / (1000 * 60 * 60 * 24))
}

// One row per customer who still owes money, oldest dues first.
export function getSummary(entries) {
  const names = [...new Set(entries.map((e) => e.customer))]
  return names
    .map((name) => {
      const mine = entries.filter((e) => e.customer === name)
      const credits = mine.filter((e) => e.type === 'credit')
      const oldest = credits.length ? credits[0].date : null
      return {
        name,
        balance: getBalance(entries, name),
        oldestDays: oldest ? daysSince(oldest) : 0,
      }
    })
    .filter((row) => row.balance > 0)
    .sort((a, b) => b.oldestDays - a.oldestDays)
}

// Sample data for the "Try demo" button.
export function demoEntries() {
  const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString()
  return [
    { id: 1, customer: 'Ramesh', type: 'credit', amount: 1500, date: daysAgo(94) },
    { id: 2, customer: 'Ramesh', type: 'credit', amount: 800, date: daysAgo(40) },
    { id: 3, customer: 'Sharma', type: 'credit', amount: 750, date: daysAgo(14) },
    { id: 4, customer: 'Sharma', type: 'payment', amount: 300, date: daysAgo(10) },
    { id: 5, customer: 'Meena', type: 'credit', amount: 200, date: daysAgo(5) },
    { id: 6, customer: 'Meena', type: 'payment', amount: 200, date: daysAgo(2) },
        { id: 7, customer: 'Suresh', type: 'credit', amount: 1200, date: daysAgo(60) },
    { id: 8, customer: 'Anita', type: 'credit', amount: 600, date: daysAgo(25) },
    { id: 9, customer: 'Kavita', type: 'credit', amount: 900, date: daysAgo(75) },
    { id: 10, customer: 'Kavita', type: 'payment', amount: 400, date: daysAgo(30) },
    { id: 11, customer: 'Lakshmi', type: 'credit', amount: 350, date: daysAgo(8) },
    { id: 12, customer: 'Imran', type: 'credit', amount: 2000, date: daysAgo(120) },
    { id: 13, customer: 'Imran', type: 'payment', amount: 500, date: daysAgo(100) },
  ]
}
const LOG_KEY = 'sunwai-log'

export function loadLog() {
  try {
    const saved = localStorage.getItem(LOG_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export function saveLog(log) {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(log))
  } catch {
    // If storage is blocked, the app still works for this visit.
  }
}

export function addLog(log, customer, text, lang) {
  const item = { id: Date.now() + Math.random(), customer, text, lang, date: new Date().toISOString() }
  return [item, ...log]
}
const PHONE_KEY = 'sunwai-phones'

export function loadPhones() {
  try {
    const saved = localStorage.getItem(PHONE_KEY)
    return saved ? JSON.parse(saved) : {}
  } catch {
    return {}
  }
}

export function savePhones(phones) {
  try {
    localStorage.setItem(PHONE_KEY, JSON.stringify(phones))
  } catch {
    // If storage is blocked, the app still works for this visit.
  }
}