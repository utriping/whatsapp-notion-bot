require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { checkIfTask } = require('./llmService');
const { createNotionTask } = require('./notionService');

// Initialize the WhatsApp client
const client = new Client({
    authStrategy: new LocalAuth(), // Saves the session locally so you don't have to scan the QR code every time
    puppeteer: {
        args: ['--no-sandbox']
    }
});

// Display the QR code in the terminal
client.on('qr', qr => {
    console.log('Please scan the QR code below with your WhatsApp:');
    qrcode.generate(qr, { small: true });
});

// Log when successfully connected
client.on('ready', () => {
    console.log('WhatsApp Bot is ready and listening for messages!');
});

// Listen for incoming messages
client.on('message', async msg => {
    // Only process messages from yourself, or you can allow anyone.
    // For a personal task bot, it's safer to only process messages from yourself or specific chats.
    // msg.fromMe is true if you sent it from another device to yourself (`You`).
    // Alternatively, you can just process everything or check `msg.from`.
    
    // To make it simple, let's process ONLY messages sent directly to the bot 
    // or if the user messages themselves ("Message Yourself" feature in WhatsApp).
    // Let's log the from address to help the user if they're debugging.
    console.log(`[Message Received] From: ${msg.from} | Type: ${msg.type}`);

    try {
        let text = msg.body;
        let imageBase64 = null;
        let mimeType = null;

        // Check if the message contains media (like an image)
        if (msg.hasMedia) {
            const media = await msg.downloadMedia();
            if (media && media.mimetype.startsWith('image/')) {
                imageBase64 = media.data;
                mimeType = media.mimetype;
                console.log('Image detected and downloaded.');
            }
        }

        // Only call LLM if there's text or an image
        if (text || imageBase64) {
            console.log('Analyzing message with Gemini...');
            const result = await checkIfTask(text, imageBase64, mimeType);

            if (result.isTask) {
                console.log(`Task detected! extracted title: "${result.taskTitle}"`);
                console.log('Adding to Notion...');
                
                const success = await createNotionTask(result.taskTitle);
                
                // Optionally reply to the WhatsApp message to confirm
                if (success) {
                    msg.reply(`✅ Added task to Notion: "${result.taskTitle}"`);
                } else {
                    msg.reply(`❌ Failed to add task to Notion. Please check your console/setup.`);
                }
            } else {
                console.log('Not a task.');
            }
        }
    } catch (error) {
        console.error('Error processing message:', error);
    }
});

// Start the client
client.initialize();
