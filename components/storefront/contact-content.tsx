"use client";

import { photoFor } from "@/lib/content";
import { useCatalog } from "./catalog-context";
import { InstagramPhone } from "./instagram-phone";
import { useLang } from "./language";
import { PageHero } from "./page-hero";
import { Reveal } from "./reveal";

const text = {
  id: {
    title: "Sapa kami",
    intro: "Ikuti cerita kami, atau mampir langsung ke kedai.",
    heading: "Terhubung dengan kami",
    subtitle: "Kabar kedai, kopi, dan merchandise terbaru ada di Instagram.",
    follow: "Ikuti di Instagram",
    map: "Peta lokasi in.migunani",
  },
  en: {
    title: "Say hello",
    intro: "Follow our story, or drop by the shop.",
    heading: "Connect with us",
    subtitle: "News about the shop, the coffee, and merchandise is on Instagram.",
    follow: "Follow on Instagram",
    map: "Map to in.migunani",
  },
};

export function ContactContent() {
  const { info, content } = useCatalog();
  const t = text[useLang()];
  const embed = `https://maps.google.com/maps?q=${encodeURIComponent(`in.migunani, ${info.address}`)}&z=17&output=embed`;

  return (
    <>
      <PageHero title={t.title} intro={t.intro} image={photoFor(content, "contactPhoto")} />

      <section className="bg-[#f4f4f4] px-4 py-20 sm:px-6">
        <div className="mx-auto grid max-w-[900px] items-center gap-12 text-center md:grid-cols-2 md:text-left">
          <div>
            <Reveal appear>
              <h2 className="text-[28px] font-medium sm:text-4xl">{t.heading}</h2>
              <p className="mt-3 text-sm sm:text-base">{t.subtitle}</p>
            </Reveal>
            <Reveal appear delay={150}>
              <a href={info.instagram} target="_blank" rel="noreferrer" className="mt-8 inline-flex min-h-12 items-center rounded-full border border-black bg-white px-8 font-medium text-black transition-colors hover:bg-black hover:text-white">
                {t.follow}
              </a>
            </Reveal>
            <Reveal appear delay={300}>
              <iframe
                src={embed}
                title={t.map}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="mt-8 h-[260px] w-full rounded-[12px] border-0 bg-[#e4e0da]"
              />
            </Reveal>
          </div>
          <Reveal appear zoom delay={250}>
            <InstagramPhone />
          </Reveal>
        </div>
      </section>
    </>
  );
}
