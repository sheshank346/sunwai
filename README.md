# Sunwai

**Your voice keeps the books. Your books win the hearing.**

Sunwai is a voice-first credit ledger for Indian kirana shopkeepers. A shopkeeper speaks her udhaar (credit) and payments, confirms them by voice, and asks who owes what. When a customer is overdue, Sunwai drafts a polite reminder in her language, reads it aloud, and opens WhatsApp only after she says yes.

Built for the Wispr Flow x Scaler hackathon, theme: Livelihoods and small business.

## The problem

Small shopkeepers give goods on credit but keep no written record. When a customer delays or denies, they have no proof and no way to send a formal reminder. Many of them cannot type comfortably and are more at home in a regional language than in writing.

## Run it (one command)

You need Docker Desktop. No keys or accounts are needed.

    docker compose up --build

Then open http://localhost:8080 in Microsoft Edge or Google Chrome and click **Try demo** to load sample customers.

Use **Edge** for Kannada, Marathi, Tamil and Bengali voices. Chrome on a typical Windows laptop has no voices for those languages.

To run without Docker: install Node.js, then `npm install` and `npm run dev`, and open http://localhost:5173.

## What it does

- **Record by voice.** "Sharma ne teen sau diye" is understood, read back, and saved only after you confirm.
- **Ask by voice.** "Sharma ji ka kitna bacha hai" and "30 din se kiska kitna baki hai".
- **Remind by voice.** "Ramesh ji ko yaad dila do" drafts the reminder in the selected language, reads it aloud, asks "kya ye bhej du?", and logs it when you say yes.
- **Voice-only mode.** One large button, nothing to type, designed for people who cannot see the screen.
- **Sent reminders log.** Who was sent which message, and when.

## Languages

- **Hindi and English:** work fully.
- **Kannada:** works for recording, questions, overdue questions, reminders and voice approval.
- **Marathi, Tamil and Bengali:** the selector and some phrases are in place, but word lists and voice-mode commands are incomplete. This is the next step.

## How it understands speech

1. The browser's built-in speech recognition turns speech into text. No key is needed.
2. A rule-based parser I wrote (`src/parser.js`) finds the customer, the amount and the intent. It knows number words in Hindi, English and Kannada.
3. Nothing is saved or sent without a spoken or tapped yes.
4. **Optional smart mode:** if a Groq key is set, sentences the rules cannot read are sent to a language model. Without a key, the app works with the rules alone and no feature crashes.

## What it depends on

- **Browser speech tools** (listening and speaking). If voices are missing for a language, the app says so and shows the message on screen. Typing and buttons still work.
- **WhatsApp.** Sunwai only opens a chat with the message filled in. The final Send tap happens in WhatsApp, so the log records "handed to WhatsApp", not "delivered".
- **Optional Groq key.** Set `VITE_GROQ_KEY` in a local `.env` file (it is git-ignored). Note: a key used in a browser app is visible to anyone who opens the page, so do not deploy a public page with a key set.
- If any of these become costly or stop working, the rules, the typed box and the button flow keep the core ledger usable.

## Known limits

- A blind user cannot type a phone number. For this demo, one "test number" box receives all reminders. A real product would store each customer's number once.
- The ledger is saved in the browser on one device. There is no account or cloud backup.
- Reminder wording in Kannada and Marathi was written by me and should be checked by a native speaker.
- Customer names in reminders appear in English letters.
- Speech recognition accuracy depends on the browser, noise and accent. The confirm step is there to catch mistakes.

## Safety choices

- Every entry and every reminder is read back and confirmed before it is saved or sent.
- Reminders come from fixed templates that use only numbers from the ledger. They cannot invent an amount or add threats.
- The `.env` file is ignored by git and by Docker, so no key is in this repository or the image.

## How AI tools were used

I used an AI assistant (Claude) while building this project, as the organisers allowed. It helped me plan the design, write and explain code, and fix errors. I ran and tested every part, made changes myself, and chose what to build. Voice input was dictated with Wispr Flow where possible.

## Built with

JavaScript, React, Vite, Docker, and the browser's built-in speech tools.
