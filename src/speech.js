// Wake up the browser's voice list as soon as the page opens.
if ('speechSynthesis' in window) {
  window.speechSynthesis.getVoices()
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices()
}

// speech.js: listening and speaking, using the browser's built-in voice tools.
// No API key needed. Works best in Google Chrome.

export const LANGUAGES = [
  { label: 'हिन्दी', code: 'hi-IN' },
  { label: 'English', code: 'en-IN' },
  { label: 'ಕನ್ನಡ', code: 'kn-IN' },
  { label: 'मराठी', code: 'mr-IN' },
  { label: 'தமிழ்', code: 'ta-IN' },
  { label: 'বাংলা', code: 'bn-IN' },
]

export function speechSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
}

// Listens once. Calls onResult(text) when words are heard, onError(kind) if something fails.
export function listen(langCode, onResult, onError, onEnd) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!Recognition) {
    onError('unsupported')
    return null
  }

  const recognition = new Recognition()
  recognition.lang = langCode
  recognition.interimResults = false
  recognition.maxAlternatives = 1

  let heardSomething = false

  recognition.onresult = (event) => {
    heardSomething = true
        onResult(event.results[0][0].transcript.replace(/[.?!,।]+(\s|$)/g, '$1'))
  }
  recognition.onerror = (event) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') onError('denied')
    else if (event.error === 'no-speech') onError('silence')
    else onError('other')
  }
  recognition.onend = () => {
    if (!heardSomething) onError('silence')
    onEnd()
  }

  recognition.start()
  return recognition
}

// Speaks a sentence aloud in the chosen language.
export function speak(text, langCode) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = langCode
  window.speechSynthesis.speak(utterance)
}
// Speaks a sentence, then runs onDone when the voice has finished.
export function speakThen(text, langCode, onDone) {
  if (!('speechSynthesis' in window)) {
    onDone()
    return
  }
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = langCode
  utterance.onend = onDone
  window.speechSynthesis.speak(utterance)
}
// Returns true if this computer has a voice for the language.
export function hasVoice(langCode) {
  if (!('speechSynthesis' in window)) return false
  const prefix = langCode.split('-')[0]
  return window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith(prefix))
}