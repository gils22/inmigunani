"use server";

import { sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { photoSlots, textSections, type PhotoKey, type Section } from "@/lib/content";
import { db } from "@/lib/db";
import { isShown } from "@/lib/features";
import { isFooterUrl, MAX_FOOTER_LINKS } from "@/lib/footer";
import { storeSettings } from "@/lib/db/schema";
import { imageKind, MAX_BYTES } from "@/lib/image";
import { defaultRecap } from "@/lib/recap";
import { putPhoto, removePhoto } from "@/lib/storage";
import type { State } from "./actions";

/** Gabungkan ke isi yang ada dalam satu perintah, supaya bagian lain tidak tertimpa. */
async function merge(values: Record<string, string>) {
  await db.update(storeSettings).set({ content: sql`${storeSettings.content} || ${JSON.stringify(values)}::jsonb` });
  updateTag("catalog");
}

export async function saveTexts(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const section = String(data.get("section"));
  if (!Object.hasOwn(textSections, section)) return { error: "Bagian tidak dikenal." };
  const keys = textSections[section as Section].fields.flatMap((field) => [field.key, `${field.key}En`]);
  await merge(Object.fromEntries(keys.map((key) => [key, String(data.get(key) ?? "").trim().slice(0, 500)])));
  return { ok: "Disimpan." };
}

export async function saveFooterLinks(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const column = (name: string, max: number) => data.getAll(name).map((value) => String(value).trim().slice(0, max));
  const labels = column("label", 40);
  const english = column("en", 40);
  const urls = column("url", 300);
  if (labels.length > MAX_FOOTER_LINKS) return { error: `Maksimal ${MAX_FOOTER_LINKS} menu.` };
  const links = labels.map((label, i) => ({ label, en: english[i] ?? "", url: urls[i] ?? "" }));
  if (links.some((link) => !link.label || !isFooterUrl(link.url))) return { error: "Isi nama menu dan tautan yang diawali https:// atau /." };
  const hidden = links.find((link) => !isShown(link.url));
  if (hidden) return { error: `Halaman ${hidden.url} sedang disembunyikan, jadi belum bisa dipasang.` };
  await merge({ footerLinks: JSON.stringify(links) });
  return { ok: "Disimpan." };
}

export async function saveRecap(_: State, data: FormData): Promise<State> {
  await requireAdmin();
  const template = String(data.get("recapTemplate") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 1500);
  // Kosong atau sama dengan bawaan tidak disimpan.
  await merge({ recapTemplate: template === defaultRecap ? "" : template });
  return { ok: "Disimpan." };
}

async function currentPhoto(key: PhotoKey) {
  const [settings] = await db.select({ content: storeSettings.content }).from(storeSettings);
  return settings.content[key] ?? "";
}

export async function uploadBanner(data: FormData): Promise<State> {
  await requireAdmin();
  const key = String(data.get("key"));
  if (!Object.hasOwn(photoSlots, key)) return { error: "Bagian tidak dikenal." };
  const file = data.get("file");
  if (!(file instanceof Blob) || file.size === 0 || file.size > MAX_BYTES) return { error: "Foto kosong atau lebih dari 4 MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = imageKind(bytes);
  if (!image) return { error: "Gunakan foto JPG, PNG, atau WebP." };

  const old = await currentPhoto(key as PhotoKey);
  await merge({ [key]: await putPhoto(`banner/${crypto.randomUUID()}.${image.ext}`, bytes, image.type) });
  await removePhoto(old);
  return { ok: "Foto disimpan." };
}

export async function resetBanner(key: PhotoKey): Promise<State> {
  await requireAdmin();
  if (!Object.hasOwn(photoSlots, key)) return {};
  const old = await currentPhoto(key);
  await merge({ [key]: "" });
  await removePhoto(old);
  return {};
}
