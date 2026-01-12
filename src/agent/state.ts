import { Annotation } from "@langchain/langgraph";

/**
 * Defines the structure of the agent's state as it moves through the graph.
 * This state is passed between nodes (parse -> translate -> summarize).
 */
export const AgentState = Annotation.Root({
    pdfName: Annotation<string>(), // Name of the uploaded PDF file
    pdfSource: Annotation<string>(), // Base64 encoded content of the PDF for processing
    extractedText: Annotation<string>(), // Raw text extracted from the PDF (if possible)
    targetLanguage: Annotation<string>(), // The user-selected language for translation
    translatedText: Annotation<string>(), // The result of the translation step
    summary: Annotation<string>(), // The final executive summary
    error: Annotation<string>(), // Any error message encountered during the workflow
});
