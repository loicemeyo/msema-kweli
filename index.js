import "dotenv/config";
import express from "express";
import twilio from "twilio";
import { downloadTwilioMedia, getMediaKind, toDataUrl } from "./services/media.js";
import { transcribeMedia, verifyImageMessage, verifyTextMessage } from "./services/openai.js";
const app = express();
app.use(express.urlencoded({ extended: false }));
function twimlMessage(message) {
  const response = new twilio.twiml.MessagingResponse();
  response.message(message);
  return response.toString();
}
app.post("/whatsapp", async (request, response) => {
  const body = request.body.Body?.trim() ?? "";
  const numMedia = Number(request.body.NumMedia ?? 0);
  if (!body && numMedia === 0) {
    response.type("text/xml").send(
      twimlMessage("Forward me a message, image, voice note, or short video to review.")
    );
    return;
  }
  if (numMedia === 0) {
    const verdict = await verifyTextMessage({ messageText: body });
    response.type("text/xml").send(twimlMessage(verdict));
    return;
  }
  const mediaUrl = request.body.MediaUrl0;
  const contentType = request.body.MediaContentType0;
  const mediaKind = getMediaKind(contentType);

  // To handle media types for trascription and image verification
  const media = await downloadTwilioMedia(mediaUrl, contentType, {
  username: process.env.TWILIO_ACCOUNT_SID,
  password: process.env.TWILIO_AUTH_TOKEN
});
if (mediaKind === "image") {
  const verdict = await verifyImageMessage({
    messageText: body,
    imageDataUrl: toDataUrl(media.buffer, contentType)
  });
  response.type("text/xml").send(twimlMessage(verdict));
  return;
}
const transcript = await transcribeMedia({
  buffer: media.buffer,
  filename: media.filename,
  contentType
});
const verdict = await verifyTextMessage({
  messageText: body,
  transcript
});
response.type("text/xml").send(twimlMessage(verdict));
});
const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
});