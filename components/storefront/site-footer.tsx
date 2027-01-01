"use client";

import Image from "next/image";
import Link from "next/link";
import { photoFor, textFor } from "@/lib/content";
import { isShown } from "@/lib/features";
import { footerLinks } from "@/lib/footer";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";
import { Reveal } from "./reveal";
import { toTop } from "./to-top";

const text = {
  id: { menu: "Menu", visit: "Kunjungi kami" },
  en: { menu: "Menu", visit: "Visit us" },
};

const heading = "text-xl font-bold";
const link = "transition-opacity hover:opacity-60";

export function SiteFooter() {
  const { info, content } = useCatalog();
  const lang = useLang();
  const t = text[lang];
  const photo = photoFor(content, "footerPhoto");
  const tagline = textFor(content, "footerTagline", lang);
  const links = footerLinks(content, info.instagram).filter((item) => isShown(item.url));

  return (
    <footer className={`relative isolate flex flex-col gap-6 overflow-hidden bg-black px-4 pb-8 pt-10 text-white sm:px-6 sm:pt-14`}>
      {photo && (
        <div className="absolute inset-0 -z-10">
          <Image src={photo} alt="" fill sizes="100vw" className="object-cover" />
          {/* Lapisan gelap tipis supaya teks putih terbaca. */}
          <span className="absolute inset-0 bg-black/45" />
        </div>
      )}
      <div className="mx-auto w-full max-w-[1392px]">
        {/* Logo diputihkan karena latarnya gelap; hanya cocok untuk logo satu warna berlatar transparan. */}
        <Link href="/" onClick={toTop} className="inline-block">
          <Image src={photoFor(content, "logo")} alt="in.migunani, beranda" width={160} height={54} className="h-auto max-h-20 w-[140px] object-contain object-left brightness-0 invert sm:w-[180px]" />
        </Link>
      </div>
      <div className="mx-auto w-full max-w-[1392px]">
        <Reveal>
          <div className="grid gap-10 sm:grid-cols-[1fr_1.4fr_1.6fr]">
            {links.length > 0 ? (
              <nav aria-label={t.menu}>
                <h2 className={heading}>{t.menu}</h2>
                <ul className="mt-4 space-y-3">
                  {links.map((item, index) => {
                    const label = (lang === "en" && item.en) || item.label;
                    return (
                      <li key={index}>
                        {item.url.startsWith("/") ? (
                          <Link href={item.url} onClick={item.url === "/" ? toTop : undefined} className={link}>{label}</Link>
                        ) : (
                          <a href={item.url} target="_blank" rel="noreferrer" className={link}>{label}</a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ) : (
              <div />
            )}
            <div>
              <h2 className={heading}>{t.visit}</h2>
              <address className="mt-4 space-y-3 not-italic">
                <p>
                  <a href={info.mapsUrl} target="_blank" rel="noreferrer" className={link}>{info.address}</a>
                </p>
                {info.hours && <p className="whitespace-pre-line">{info.hours}</p>}
              </address>
            </div>
            {tagline && <p className="whitespace-pre-line text-lg leading-7 sm:max-w-xs sm:justify-self-end sm:text-right">{tagline}</p>}
          </div>
        </Reveal>
        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-white/20 pt-6 text-sm text-white/70 sm:flex-row sm:justify-between">
          <p>© 2026 in.migunani</p>
          <p className="flex gap-3">
            <Link href="/privacy" className={link}>Privacy Policy</Link>
            <span aria-hidden="true">·</span>
            {/* prefetch={false}: alamat ini sengaja tidak ada, supaya tampil halaman 404. */}
            <Link href="/404" prefetch={false} className={link}>404 Not Found</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
