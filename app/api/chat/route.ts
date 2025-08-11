import {
  streamText,
  type UIMessage,
  convertToModelMessages,
  type LanguageModel,
} from "ai";
import { NextResponse } from "next/server";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY || "",
});

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_API_KEY || "",
});

export async function POST(req: Request) {
  const { messages, model }: { messages: UIMessage[]; model: string } =
    await req.json();

  let selectedModel: LanguageModel;

  switch (model) {
    case "openai/gpt-4o":
      selectedModel = openai("gpt-4o");
      break;
    case "google/gemini-2.0-flash":
      selectedModel = google("gemini-2.0-flash");
      break;
    default:
      console.warn(
        `Unhandled model: ${model}. Falling back to OpenAI Gemini 2.0.`
      );
      selectedModel = google("gemini-2.0-flash");
      break;
  }

  try {
    const result = streamText({
      model: selectedModel,
      messages: convertToModelMessages(messages),
      system:
        "You are a helpful assistant that can answer questions and help with tasks",
    });

    return result.toUIMessageStreamResponse({
      sendSources: true,
      sendReasoning: true,
    });
  } catch (error) {
    console.error("Error in API route:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}
