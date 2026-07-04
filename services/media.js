const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const SUPPORTED_AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/m4a",
  "audio/wav",
  "audio/webm",
  "audio/ogg"
]);
const SUPPORTED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/ogg"
]);
export function getMediaKind(contentType = "") {
  if (SUPPORTED_IMAGE_TYPES.has(contentType)) return "image";
  if (SUPPORTED_AUDIO_TYPES.has(contentType)) return "audio";
  if (SUPPORTED_VIDEO_TYPES.has(contentType)) return "video";
  return "unsupported";
}
export async function downloadTwilioMedia(mediaUrl, contentType, credentials) {
  const response = await fetch(mediaUrl, {
    headers: {
      Authorization: `Basic ${Buffer.from(`${credentials.username}:${credentials.password}`).toString("base64")}`
    }
  });
  if (!response.ok) {
    throw new Error(`Failed to download media: ${response.status} ${response.statusText}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuffer),
    filename: `incoming.${contentType.split("/")[1] ?? "bin"}`
  };
}
export function toDataUrl(buffer, contentType) {
  return `data:${contentType};base64,${buffer.toString("base64")}`;
}