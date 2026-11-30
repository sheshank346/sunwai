# Sunwai

**Your voice keeps the books. Your books win the hearing.**

Sunwai is a voice-first credit ledger for Indian kirana shopkeepers. A shopkeeper speaks their udhaar (credit) and payments, confirms them by voice, and asks who owes what. When a customer is overdue, Sunwai drafts a polite reminder in their language, reads it aloud, and opens WhatsApp only after they approve it.

Built for the **Wispr Flow × Scaler Hackathon — India Runs on Voice.**
Theme: **Livelihoods and Small Business.**

- **Live demo:** [https://sunwai-red.vercel.app](https://sunwai-red.vercel.app)
- **Demo video:** [https://youtu.be/p9ctlOQxyYE?si=2LX-4e8G1DlxMnwl](https://youtu.be/p9ctlOQxyYE?si=2LX-4e8G1DlxMnwl)
- **GitHub:** [https://github.com/sheshank346/sunwai](https://github.com/sheshank346/sunwai)



## The problem

Small shopkeepers give goods on credit but often struggle to maintain accurate records. When a customer delays or disputes a payment, it becomes difficult to remember every transaction and establish how much is owed. Following up manually can also strain relationships with customers.

Many shopkeepers are more comfortable speaking in their regional language than typing into an application or navigating complicated digital accounting tools.

Sunwai makes bookkeeping as simple as having a conversation. A shopkeeper can record credit, track payments, check balances and follow up with customers using their voice.

## Run it (one command)

You need Docker Desktop. **No keys or accounts are needed.**

```bash
git clone https://github.com/sheshank346/sunwai.git
cd sunwai
docker compose up --build
```

Then open [http://localhost:8080](http://localhost:8080) in **Microsoft Edge** or Google Chrome.

The app starts with a welcome screen. Choose your language and tap **Tap to begin** to enter Sunwai.

Without Docker: install Node.js, run `npm install` and `npm run dev`, and open [http://localhost:5173](http://localhost:5173).

**Live demo:** [https://sunwai-red.vercel.app](https://sunwai-red.vercel.app)

The public demo runs the same app with the same limitations (rule-based parsing, no Groq key). Allow microphone access and begin using Sunwai.

## What it does

| You say                                | Sunwai does                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------ |
| "Sharma ne teen sau diye"              | Understands a ₹300 payment, reads it back and saves it only after you confirm. |
| "Ramesh ji ne aath sau ka udhaar liya" | Records ₹800 credit after confirmation.                                        |
| "Sharma ji ka kitna bacha hai?"        | Answers the customer's outstanding balance aloud.                              |
| "30 din se kiska kitna baki hai?"      | Lists customers with dues older than 30 days, oldest first.                    |
| "Ramesh ji ko yaad dila do"            | Drafts a polite reminder, reads it aloud and asks for approval.                |
| "Theek hai, bhej do"                   | Opens WhatsApp with the approved reminder ready to send.                       |

Also:

- **Voice-only mode:** A large voice button allows interaction without needing to type or navigate through multiple controls.
- **Sent reminders log:** Keeps a record of which customer was handed which reminder and when.
- **Reminders in the selected language:** Both the written reminder and spoken confirmation follow the chosen language.
- **Typed fallback:** A text box and buttons remain available when the microphone is blocked or unavailable.
- **Customer-specific phone numbers:** Each customer can have their own phone number instead of sharing one common reminder number.
- **Voice-based number collection:** The shopkeeper can speak a customer's phone number, hear it read back and confirm it.
- **Welcome screen:** Introduces Sunwai with language greetings and the Speak, Confirm and Remind flow.
- **Transaction read-back:** Sunwai reads back the interpreted transaction details before saving them.

## Languages

Sunwai supports voice interaction in all six languages:

| Language | Status        |
| -------- | ------------- |
| Hindi    | Fully working |
| English  | Fully working |
| Kannada  | Fully working |
| Marathi  | Fully working |
| Tamil    | Fully working |
| Bengali  | Fully working |

The welcome screen also displays greetings in all six languages. Shopkeepers can use Sunwai in the language they are comfortable speaking.

Voice availability and speech recognition accuracy can still vary depending on the browser, device, accent and background noise.

## How it understands speech

1. The browser's built-in speech recognition turns your voice into text. No API key is needed.
2. A rule-based parser written for this project (`src/parser.js`) identifies the customer, amount and intended action. It understands number words in Hindi, English and Kannada, along with spoken customer names in Hindi and Kannada scripts.
3. The app reads back the interpreted information. Nothing is saved or handed off without confirmation.
4. **Optional smart mode:** If a Groq key is set in a local `.env` file, sentences the rules cannot understand can be sent to a language model. Without a key, the app continues using the rule-based parser.

## What it depends on

- **Browser speech tools:** Sunwai uses the browser's built-in speech recognition and speech synthesis for listening and speaking. Available voices differ between browsers and devices. Typing and buttons remain available as alternatives.
- **WhatsApp:** Sunwai opens a WhatsApp chat with the reminder message filled in. The final Send tap happens inside WhatsApp, so the app records "handed to WhatsApp", not "delivered".
- **An optional language-model key (Groq):** Set `VITE_GROQ_KEY` in a local `.env` file. This key is not required for the normal experience. A key used in a browser application is visible to anyone who opens the page, so the public demo does not include one.
- **Local browser storage:** The ledger is stored in the browser on the device being used. No account or cloud service is required for the prototype.

If an optional service is unavailable, the rule-based parser, typed input and button flow keep the core ledger usable.

## Safety choices

- Every transaction is read back and confirmed before it is saved.
- Customer phone numbers are read back so the shopkeeper can verify them.
- Reminders are reviewed and approved before WhatsApp is opened.
- Reminder amounts come from the ledger. Fixed templates prevent the app from inventing amounts or adding threatening language.
- If speech is unclear, the app does not silently save the transaction. It asks the user to try again.
- The final WhatsApp Send action stays under the shopkeeper's control.
- No API secrets are included in the repository or Docker image.

## Known limits

- The ledger is stored in the browser on one device. There is no account system or cloud backup.
- Speech recognition accuracy depends on the browser, microphone, background noise and accent. The confirmation step helps catch mistakes.
- Available speech voices vary between browsers and devices, even when all six languages are supported by Sunwai.
- WhatsApp handoff does not confirm that a message was delivered or read. The final Send action happens in WhatsApp.
- Days overdue are counted from each customer's oldest credit entry.
- Customer names inside reminder messages appear in English letters.
- Reminder wording should be reviewed by native speakers to ensure it sounds natural in every supported language.

## Project structure

```text
src/
  App.jsx          main screen, ledger list, sent-reminders log
  Welcome.jsx      multilingual welcome screen
  VoiceMode.jsx    voice-only mode: questions, overdue list, reminders
  ReminderBox.jsx  per-customer reminder with read-aloud and WhatsApp link
  parser.js        rule-based understanding of spoken sentences
  names.js         spoken names in Hindi and Kannada letters to ledger names
  ledger.js        entries, balances, demo data, sent log
  reminder.js      reminder templates per language, WhatsApp link
  answers.js       spoken answers per language
  speech.js        listening and speaking helpers
  smart.js         optional language-model fallback

Dockerfile
docker-compose.yml
```

## Built with

JavaScript, React, Vite, Docker, the browser's built-in speech tools, and optional Groq-powered smart parsing.
