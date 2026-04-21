require('dotenv').config();
const { Client } = require("@notionhq/client");

const notion = new Client({
    auth: process.env.NOTION_API_KEY,
});

/**
 * Creates a new task in the Notion database.
 * @param {string} title - The title of the task.
 * @returns {Promise<boolean>} True if successful, false otherwise.
 */
async function createNotionTask(title) {
    if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
        console.error("Notion API Key or Database ID is missing in .env");
        return false;
    }

    try {
        const response = await notion.pages.create({
            parent: { database_id: process.env.NOTION_DATABASE_ID },
            properties: {
                title: { // In Notion, the default name/title column is typed 'title' (case exact name depends on the user, but the key is usually 'Name' or 'Title', wait it must map to the column NAME)
                    // We will use "Name" or "Task" or whatever the user has, wait, typically the primary key column name doesn't matter if we just use "title" type? No, we MUST pass the exact property name.
                    // But if we don't know the exact property name, the safest bet for the primary title column is "Name" (default) or "title" (the type). In Notion API, you usually pass the property name. 
                    // Let's assume the name is "Name", or we pull the DB schema first to find the title property name.
                    // A better approach is to query the database, find the property of type "title", and use its name.
                }
            }
        });
        
        console.log(`Successfully added task to Notion: ${title}`);
        return true;
    } catch (error) {
        console.error("Error creating Notion task:", error.message);
        return false;
    }
}

// More robust version that dynamically finds the title property
async function createNotionTaskDynamic(title) {
    if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
        console.error("Notion API Key or Database ID is missing in .env");
        return false;
    }

    try {
        // First retrieve the database to find the title property name
        const dbInfo = await notion.databases.retrieve({ database_id: process.env.NOTION_DATABASE_ID });
        
        let titlePropertyName = "Name"; // Fallback default
        for (const [key, value] of Object.entries(dbInfo.properties)) {
            if (value.type === "title") {
                titlePropertyName = key;
                break;
            }
        }

        const response = await notion.pages.create({
            parent: { database_id: process.env.NOTION_DATABASE_ID },
            properties: {
                [titlePropertyName]: {
                    title: [
                        {
                            text: {
                                content: title
                            }
                        }
                    ]
                }
            }
        });
        
        console.log(`Successfully added task to Notion: ${title}`);
        return true;
    } catch (error) {
        console.error("Error creating Notion task:", error.message);
        return false;
    }
}

module.exports = {
    createNotionTask: createNotionTaskDynamic
};
