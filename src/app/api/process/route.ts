import { NextRequest, NextResponse } from "next/server";
import { graph } from "@/agent/graph";

/**
 * API Route: POST /api/process
 * Handles PDF uploads, initializes the agent workflow, and returns the results.
 * 
 * Steps:
 * 1. Receives a FormData object containing the PDF file and target language.
 * 2. Converts the File object to a Base64 string (required for Gemini multimodal input).
 * 3. Initializes the LangGraph agent with the starting state.
 * 4. Awaits the final result from the agent.
 * 5. Returns the extracted text, translation, and summary as JSON.
 */
export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;
        const language = formData.get("language") as string;

        if (!file) {
            return NextResponse.json(
                { error: "No file provided" },
                { status: 400 }
            );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const base64 = buffer.toString("base64");

        const initialState = {
            pdfName: file.name,
            pdfSource: base64, // Pass base64 to agent
            targetLanguage: language || "Spanish", // Default to Spanish
        };

        const result = await graph.invoke(initialState);

        return NextResponse.json(result);
    } catch (error) {
        console.error("Error processing PDF:", error);
        return NextResponse.json(
            { error: "Failed to process PDF" },
            { status: 500 }
        );
    }
}
