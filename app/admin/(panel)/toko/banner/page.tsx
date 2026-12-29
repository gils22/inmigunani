import { BannerPhoto } from "@/components/admin/banner-photo";
import { TextSection } from "@/components/admin/text-section";
import { requireAdmin } from "@/lib/auth/admin";
import { photoFor, photoSlots, type PhotoKey } from "@/lib/content";
import { db } from "@/lib/db";
import { storeSettings } from "@/lib/db/schema";
import { SHOW } from "@/lib/features";

export default async function BannerPage() {
  await requireAdmin();
  const [{ content }] = await db.select({ content: storeSettings.content }).from(storeSettings);
  const photo = (slot: PhotoKey) => (
    <BannerPhoto key={slot} slot={slot} label={photoSlots[slot].label} empty={photoSlots[slot].empty} photo={photoFor(content, slot)} custom={Boolean(content[slot])} />
  );

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Foto & teks</h1>
      <p className="text-sm text-neutral-500">Teks yang dikosongkan memakai bawaan.</p>
      {photo("heroPhoto")}
      <TextSection section="hero" content={content} />
      {/* Isian mengikuti saklar di lib/features.ts: yang tidak tayang tidak perlu dikelola. */}
      {SHOW.story && <TextSection section="story" content={content} />}
      {SHOW.collections && <TextSection section="collections" content={content} />}
      {/* Foto Kedai dan Kopi juga dipakai halaman Tentang. */}
      {(SHOW.collections || SHOW.aboutPage) && (
        <div className="grid gap-3 sm:grid-cols-3">{(["placePhoto", "coffeePhoto"] as const).map(photo)}</div>
      )}
      {SHOW.collections && photo("merchPhoto")}
      {photo("socialPhoto")}
      <TextSection section="social" content={content} />
      {SHOW.aboutPage && (
        <>
          <h2 className="pt-4 font-semibold">Halaman Tentang</h2>
          <p className="text-sm text-neutral-500">Bagian &quot;Siapa kami&quot; memakai foto Koleksi: Kedai dan Kopi di atas.</p>
          {photo("aboutPhoto")}
          <div className="grid gap-3 sm:grid-cols-3">{(["gallery1", "gallery2", "gallery3"] as const).map(photo)}</div>
        </>
      )}
      {SHOW.contactPage && (
        <>
          <h2 className="pt-4 font-semibold">Halaman Kontak</h2>
          {photo("contactPhoto")}
          <p className="text-sm text-neutral-500">Isi mockup ponsel: unggah tangkapan layar profil Instagram yang terbaru.</p>
          {photo("instagramPhoto")}
        </>
      )}
      {SHOW.productsPage && (
        <>
          <h2 className="pt-4 font-semibold">Halaman Produk</h2>
          {photo("productsPhoto")}
        </>
      )}
      <h2 className="pt-4 font-semibold">Halaman Privacy Policy</h2>
      {photo("privacyPhoto")}
    </div>
  );
}
