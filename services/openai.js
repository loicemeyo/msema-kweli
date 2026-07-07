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