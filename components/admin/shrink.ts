/** Perkecil di HP sebelum dikirim: foto kamera bisa belasan MB. */
export async function shrink(file: File) {
  const source = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale);
  canvas.height = Math.round(source.height * scale);
  canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);
  // Browser yang tidak bisa membuat WebP otomatis menghasilkan PNG.
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), "image/webp", 0.85));
}
