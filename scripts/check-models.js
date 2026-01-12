// Node 18+ has global fetch, so we don't need node-fetch


const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const API_KEY = process.env.GOOGLE_API_KEY;

if (!API_KEY) {
    console.error("Error: GOOGLE_API_KEY not found in .env.local");
    process.exit(1);
}

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

console.log("Checking available models...");

(async () => {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        if (data.models) {
            console.log("Available Models:");
            data.models.forEach(m => {
                console.log(`- ${m.name} (Supported methods: ${m.supportedGenerationMethods})`);
            });
        } else {
            console.log("No models returned. Response:", data);
        }
    } catch (error) {
        console.error("Failed to list models:", error.message);
    }
})();
