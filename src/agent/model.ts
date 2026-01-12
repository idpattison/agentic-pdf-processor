import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

/**
 * Initialize the Google Gemini Chat Model.
 * We use 'gemini-2.0-flash' as it offers a good balance of speed and multimodal capabilities.
 * Temperature is set to 0 for deterministic outputs.
 */
export const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.0-flash",
    temperature: 0,
    maxOutputTokens: 2048,
});
