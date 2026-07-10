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
//Add function to verify text messages and transcripts
export async function verifyTextMessage({ messageText, transcript }) {
  const content = [
    transcript ? `Forwarded media transcript:\n${transcript}` : null,
    messageText ? `Forwarded message text:\n${messageText}` : null,
    "Assess whether this looks legitimate, misleading, or too uncertain to trust."
  ]
    .filter(Boolean)
    .join("\n\n");
  const response = await client.responses.create({
    ...buildResponseOptions(),
    input: content
  });
  return response.output_text.trim();
}
//Add function to verify image messages
export async function verifyImageMessage({ messageText, imageDataUrl }) {
  const response = await client.responses.create({
    ...buildResponseOptions(),
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: [
              "This image was forwarded in WhatsApp.",
              messageText ? `Caption or extra text:\n${messageText}` : "No caption was included.",
              "If the image appears to show an official notice, advisory, flyer, or screenshot, search the web to see whether matching official information exists."
            ].join("\n\n")
          },
          {
            type: "input_image",
            image_url: imageDataUrl
          }
        ]
      }
    ]
  });
  return response.output_text.trim();
}