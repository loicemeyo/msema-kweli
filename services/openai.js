import OpenAI from "openai";
import { toFile } from "openai/uploads";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

//Function to transcribe media files
export async function transcribeMedia({ buffer, filename, contentType }) {
  const file = await toFile(buffer, filename, { type: contentType });
  const transcript = await client.audio.transcriptions.create({
    file,
    model: process.env.OPENAI_TRANSCRIPTION_MODEL || "gpt-4o-mini-transcribe"
  });
  return transcript.text;
}
//Add verification prompts for text and image messages

function buildInstructions() {
  return [
    "You verify forwarded WhatsApp content for everyday users.",
    "Be careful, skeptical, and easy to understand.",
    "When the content makes factual, current, or time-sensitive claims, search the web before deciding.",
    "Prefer official, primary, or highly credible sources when available.",
    "If a reliable source confirms the content, say that clearly.",
    "If reliable sources contradict it, say that clearly.",
    "If the search results are weak, missing, or inconclusive, say so instead of guessing.",
    "Use exactly this format:",
    "Verdict: <Likely legitimate | Unclear | Likely misleading>",
    "Reason: <one or two short sentences>",
    "Check next: <one practical verification step>",
    "Confidence: <Low | Medium | High>"
  ].join(" ");
}

//Add lightweight web verification for text messages
function buildResponseOptions() {
  return {
    model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
    instructions: buildInstructions(),
    tools: [
      {
        type: "web_search",
        search_context_size: "medium"
      }
    ],
    include: ["web_search_call.action.sources"]
  };
}