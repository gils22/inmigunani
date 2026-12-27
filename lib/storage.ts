import "server-only";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

// Endpoint dan region dibaca dari variabel AWS_* milik Neon. Neon mewajibkan path style.
// Kredensial ditulis eksplisit supaya variabel AWS bawaan hosting (mis. AWS_SESSION_TOKEN) tidak ikut terpakai.
const s3 = new S3Client({
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "", secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "" },
});
const BUCKET = "products";
const base = () => `${process.env.AWS_ENDPOINT_URL_S3!.replace(/\/$/, "")}/${BUCKET}/`;

/** Simpan foto dan kembalikan alamat publiknya. */
export async function putPhoto(key: string, body: Uint8Array, contentType: string) {
  // Nama file selalu baru, jadi aman di-cache lama.
  await s3.send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: contentType, CacheControl: "public, max-age=31536000, immutable" }));
  return base() + key;
}

/** Foto bawaan di folder public/ tidak ikut dihapus, hanya yang ada di bucket. */
export async function removePhoto(url: string) {
  if (!url.startsWith(base())) return;
  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: url.slice(base().length) }));
}
