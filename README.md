# WhatsApp to Notion Task Bot

A Node.js bot that connects to your WhatsApp, listens for incoming messages (text or images), uses the Google Gemini 2.5 Flash API to determine if the message is a task, and dynamically pushes detected tasks into a Notion database.

## Prerequisites
- Node.js
- WhatsApp account
- Notion Internal Integration & Database
- Google Gemini API Key

## Setup
1. Clone the repository and run `npm install`.
2. Copy `.env.example` to `.env` and fill in your keys:
   - `NOTION_API_KEY`: Your exact Notion integration token.
   - `NOTION_DATABASE_ID`: The ID from your Notion database URL.
   - `GEMINI_API_KEY`: Your free Gemini API key.
3. Start the bot with `node index.js`.
4. Scan the QR code printed in the terminal using your WhatsApp app.
5. Send a message to yourself to test it out!
