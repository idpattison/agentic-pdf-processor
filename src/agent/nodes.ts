import { AgentState } from "./state";
import { model } from "./model";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdf = require("pdf-parse"); // v1.1.1 main entry is index.js which exports function

import { HumanMessage, SystemMessage } from "@langchain/core/messages";

/**
 * Parses the PDF content to extract text.
 * Checks if the extracted text is too short (indicating an image-based PDF).
 * If so, it returns an empty string for extractedText, allowing the next nodes to fall back to multimodal processing.
 */
export const parsePDF = async (state: typeof AgentState.State) => {
    try {
        const { pdfSource, pdfName } = state;
        if (!pdfSource) {
            throw new Error("No PDF source provided");
        }

        // Convert base64 to buffer
        const buffer = Buffer.from(pdfSource, "base64");


        const data = await pdf(buffer);

        const rawText = data.text;
        const cleanedText = rawText.trim();
        console.log("PDF parsed. Raw length:", rawText.length, "Cleaned length:", cleanedText.length);

        if (cleanedText.length < 50) {
            console.warn("Warning: Extracted text is very short. PDF might be an image. Passing raw PDF to model.");
            // We return empty extractedText but keep pdfSource in state to use it downstream
            return {
                extractedText: "",
                // We'll add a flag or just rely on empty text check downstream
            };
        }

        return {
            extractedText: cleanedText,
        };
    } catch (error) {
        console.error("Error in parsePDF:", error);
        return {
            error: `Failed to parse PDF: ${(error as Error).message} `,
        };
    }
};

/**
 * Translates the extracted text or the PDF itself into the target language.
 * Uses a multimodal approach:
 * 1. If text was successfully extracted, it translates the text.
 * 2. If text is missing/empty (image-based PDF), it sends the raw PDF to Gemini to "read" and translate.
 */
export const translateText = async (state: typeof AgentState.State) => {
    try {
        const { extractedText, targetLanguage, pdfSource } = state;

        if (!targetLanguage) return { translatedText: extractedText };

        let messageContent: any[] = [
            {
                type: "text",
                text: `You are a professional translator. Translate the content of this document into ${targetLanguage}. Maintain original formatting.`
            }
        ];

        // If we have text, use it. If not, and we have PDF source, use multimodal input.
        if (extractedText) {
            messageContent.push({ type: "text", text: extractedText });
        } else if (pdfSource) {
            console.log("Using PDF source for translation (multimodal)");
            messageContent.push({
                type: "media",
                mimeType: "application/pdf",
                data: pdfSource
            });
        } else {
            return { error: "No text or PDF source to translate" };
        }

        const messages = [new HumanMessage({ content: messageContent })];

        const response = await model.invoke(messages);
        return {
            translatedText: response.content as string,
        };
    } catch (error) {
        return {
            error: `Translation failed: ${(error as Error).message} `,
        };
    }
};

/**
 * Summarizes the document content.
 * Prioritizes content in this order:
 * 1. Translated Text (if available)
 * 2. Extracted Text (if no translation needed)
 * 3. Raw PDF (if text extraction failed)
 */
export const summarizeText = async (state: typeof AgentState.State) => {
    try {
        const { translatedText, extractedText, pdfSource } = state;

        // If we have translated text, summarize that. 
        // If not, use extracted text.
        // If not, use PDF source (multimodal).

        let messageContent: any[] = [
            {
                type: "text",
                text: "You are an expert summarizer. Provide a concise summary of this document."
            }
        ];

        if (translatedText) {
            messageContent.push({ type: "text", text: translatedText });
        } else if (extractedText) {
            messageContent.push({ type: "text", text: extractedText });
        } else if (pdfSource) {
            console.log("Using PDF source for summarization (multimodal)");
            messageContent.push({
                type: "media",
                mimeType: "application/pdf",
                data: pdfSource
            });
        } else {
            return { error: "No content to summarize" };
        }

        const messages = [new HumanMessage({ content: messageContent })];

        const response = await model.invoke(messages);
        return {
            summary: response.content as string,
        };
    } catch (error) {
        return {
            error: `Summarization failed: ${(error as Error).message} `,
        };
    }
};
