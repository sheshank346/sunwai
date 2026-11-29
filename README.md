# Sunwai

**Your voice keeps the books. Your books win the hearing.**

Sunwai is a voice-first credit ledger for Indian kirana shopkeepers. A shopkeeper speaks her udhaar (credit) and payments, confirms them by voice, and asks who owes what. When a customer is overdue, Sunwai drafts a polite reminder in her language, reads it aloud, and opens WhatsApp only after she says yes.

Built for the Wispr Flow x Scaler hackathon, India Runs on Voice. Theme: Livelihoods and small business.

- **Demo video:** _add your YouTube link here_
- **Live demo (optional):** https://sunwai-red.vercel.app

## The problem

Small shopkeepers give goods on credit but keep no written record. When a customer delays or denies, they have no proof and no way to send a formal reminder, so they either absorb the loss or strain a relationship they depend on. Many of them cannot type comfortably and are more at home in a regional language than in writing.

## Run it (one command)

You need Docker Desktop. **No keys or accounts are needed.**

```
docker compose up --build
```

Then open http://localhost:8080 in **Microsoft Edge** or Google Chrome and click **Try demo** to load sample customers.

Use **Edge** for Kannada, Marathi, Tamil and Bengali voices. Chrome on a typical Windows laptop has no voices for those languages.

Without Docker: install Node.js, run `npm install` and `npm run dev`, and open http://localhost:5173.

**Live demo:** https://sunwai-red.vercel.app runs the same app with the same limits (rules only, no key). Allow the microphone, then click **Try demo**.

## What it does

| You say | Sunwai does |
|---|---|
| "Sharma ne teen sau diye" | Understands a Rs 300 payment, reads it back, and saves it only after you confirm |
| "Ramesh ji ne aath sau ka udhaar liya" | Records Rs 800 credit, after confirmation |
| "Sharma ji ka kitna bacha hai" | Answers the balance aloud |
| "30 din se kiska kitna baki hai" | Lists who has dues older than 30 days, oldest first |
| "Ramesh ji ko aur Sharma ji ko yaad dila do" | Drafts a reminder for each, reads them aloud, asks "kya ye bhej du?" |
| "Thik hai bhejdo" | Logs the reminders and hands each to WhatsApp |

Also:
- **Voice-only mode:** one large button, nothing to type, so someone who cannot see the screen can use it after the first tap.
- **Sent reminders log:** who was sent which message, and when.
- **Reminders in the selected language:** the written message and the spoken question both follow your language choice.
- **Typed fallback:** a text box and buttons work whenever the microphone is blocked or unavailable.

## Languages

| Language | Status |
|---|---|
| Hindi, English | Fully working |
| Kannada | Recording, questions, overdue questions, reminders and voice approval |
| Marathi, Tamil, Bengali | Language selector and some spoken phrases are in place. Word lists and voice-mode commands are the next step |

## How it understands speech

1. The browser's built-in speech recognition turns your voice into text. No key is needed.
2. A rule-based parser written for this project (`src/parser.js`) finds the customer, the amount and the intent. It knows number words in Hindi, English and Kannada, and spoken names in Hindi and Kannada letters.
3. Nothing is saved or sent without a spoken or tapped yes.
4. **Optional smart mode:** if a Groq key is set in a local `.env` file, sentences the rules cannot read are sent to a language model. Without a key the app shows no error and keeps using the rules.

## What it depends on

- **Browser speech tools** for listening and speaking. If a language has no voice on the device, the app says so and shows the message on screen. Typing and buttons still work.
- **WhatsApp.** Sunwai only opens a chat with the message filled in. The final Send tap happens in WhatsApp, so the log records "handed to WhatsApp", not "delivered".
- **An optional language-model key (Groq).** Set `VITE_GROQ_KEY` in a local `.env` file, which is ignored by git and by Docker. A key used in a browser app is visible to anyone who opens the page, so never deploy a public page with a key set. The live demo has none.
- **If any of these become costly or stop working,** the rules, the typed box and the button flow keep the core ledger usable.

## Safety choices

- Every entry and every reminder is read back and confirmed before it is saved or sent.
- Reminders come from fixed templates that use only numbers from the ledger. They cannot invent an amount or add threats.
- If speech is unclear, nothing is saved and the app asks the user to say it again.
- No secrets are in this repository or the Docker image.

## Known limits

- A blind user cannot type a phone number. For this prototype, one "test number" box receives all reminders. A real product would store each customer's number once, with help from a sighted person.
- The ledger is stored in the browser on one device. There is no account or cloud backup.
- "Days overdue" counts from each customer's oldest credit entry.
- Reminder wording in Kannada and Marathi was written by the developer and should be checked by a native speaker.
- Customer names inside reminders appear in English letters.
- Speech recognition accuracy depends on the browser, noise and accent. The confirmation step exists to catch mistakes.

## Project structure

```
src/
  App.jsx          main screen, ledger list, sent-reminders log
  VoiceMode.jsx    voice-only mode: questions, overdue list, reminders
  ReminderBox.jsx  per-customer reminder with read-aloud and WhatsApp link
  parser.js        rule-based understanding of spoken sentences
  names.js         spoken names in Hindi and Kannada letters to ledger names
  ledger.js        entries, balances, demo data, sent log
  reminder.js      reminder templates per language, WhatsApp link
  answers.js       spoken answers per language
  speech.js        listening and speaking helpers
  smart.js         optional language-model fallback
Dockerfile, docker-compose.yml
```

## How AI tools were used

I used an AI assistant (Claude) while building this project, which the organisers confirmed was allowed. It helped me plan the design, write and explain code, and fix errors. I ran and tested every part, made changes myself, and decided what to build and what to leave out.

## Built with

JavaScript, React, Vite, Docker, and the browser's built-in speech tools.
