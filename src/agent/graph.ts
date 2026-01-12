import { StateGraph, START, END } from "@langchain/langgraph";
import { AgentState } from "./state";
import { parsePDF, translateText, summarizeText } from "./nodes";

const shouldContinue = (state: typeof AgentState.State) => {
    if (state.error) {
        return END;
    }
    return "translate";
};

const shouldSummarize = (state: typeof AgentState.State) => {
    if (state.error) {
        return END;
    }
    return "summarize";
};

/**
 * Defines the LangGraph workflow.
 * The flow is: START -> parse -> translate -> summarize -> END.
 * Conditional edges check for errors at each step to halt execution early if needed.
 */
const workflow = new StateGraph(AgentState)
    .addNode("parse", parsePDF)
    .addNode("translate", translateText)
    .addNode("summarize", summarizeText)
    .addEdge(START, "parse")
    .addConditionalEdges("parse", shouldContinue, ["translate", END])
    .addConditionalEdges("translate", shouldSummarize, ["summarize", END])
    .addEdge("summarize", END);

// Compile the graph into a runnable executable
export const graph = workflow.compile();
