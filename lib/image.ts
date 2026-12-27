export const MAX_BYTES = 4 * 1024 * 1024;

/** Jenis file ditentukan dari isinya, bukan dari nama atau label kiriman browser. */
export function imageKind(bytes: Uint8Array) {
  const head = Buffer.from(bytes.subarray(0, 12)).toString("latin1");
  if (head.startsWith("\xff\xd8\xff")) return { ext: "jpg", type: "image/jpeg" };
  if (head.startsWith("\x89PNG")) return { ext: "png", type: "image/png" };
  if (head.startsWith("RIFF") && head.slice(8) === "WEBP") return { ext: "webp", type: "image/webp" };
  return null;
}
