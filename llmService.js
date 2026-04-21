require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Checks if the given text or image is a task.
 * @param {string} text - The message text.
 * @param {string} [imageBase64] - The base64 encoded image data (optional).
 * @param {string} [mimeType] - The MIME type of the image (optional).
 * @returns {Promise<{isTask: boolean, taskTitle: string}>}
 */
async function checkIfTask(text, imageBase64, mimeType) {
    if (!process.env.GEMINI_API_KEY) {
        console.error("GEMINI_API_KEY is not set.");
        return { isTask: false };
    }

    try {
        let prompt = `
You are an intelligent assistant that helps manage tasks.
Analyze the following message (and image if provided). 
Determine if this message represents a task or a "to-do" item for the user.
The user's details are the following: 
Name- Utkarsh Shree Niraj Tripathi
Roll No- 50
Regular student
T&P id- 1032230866@tcetmumbai.in or 23-EXTC50-27
Branch- EXTC(Electronics and Telecommunications)
Batch- 2023-2027
Engineering Student.
If it is a task, extract a concise "taskTitle".
If it is NOT a task (e.g., casual conversation, a meme, a simple acknowledgement), set isTask to false.

Respond in pure JSON format:
{
  "isTask": true/false,
  "taskTitle": "Extracted task title if isTask is true, otherwise empty string"
}

Message Text: "${text || 'No text provided'}"
`;

        let contents = [prompt];

        if (imageBase64 && mimeType) {
            contents.push({
                inlineData: {
                    data: imageBase64,
                    mimeType: mimeType
                }
            });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: contents,
            config: {
                responseMimeType: "application/json",
                temperature: 0.2
            }
        });

        const resultText = response.text;
        
        try {
            const parsed = JSON.parse(resultText);
            return {
                isTask: !!parsed.isTask,
                taskTitle: parsed.taskTitle || "Untitled Task"
            };
        } catch (parseError) {
            console.error("Failed to parse Gemini response as JSON:", resultText);
            return { isTask: false };
        }
    } catch (error) {
        console.error("Error communicating with Gemini API:", error);
        return { isTask: false };
    }
}

module.exports = {
    checkIfTask
};
