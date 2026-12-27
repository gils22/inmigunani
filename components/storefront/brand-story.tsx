"use client";

import { textFor } from "@/lib/content";
import { useCatalog } from "./catalog-context";
import { useLang } from "./language";
import { Reveal } from "./reveal";

export function BrandStory() {
  const lang = useLang();
  const { content } = useCatalog();
  return (
    <section id="cerita" className="scroll-mt-[72px] bg-[#f4f4f4] px-5 py-20 text-center sm:py-32">
      <Reveal>
        <p className="text-base font-medium">{textFor(content, "storyEyebrow", lang)}</p>
      </Reveal>
      <Reveal delay={100}>
        <h2 className="mx-auto mt-6 max-w-4xl text-[28px] font-medium leading-snug sm:text-4xl">{textFor(content, "storyTitle", lang)}</h2>
      </Reveal>
      <Reveal delay={200}>
        <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 sm:text-base">{textFor(content, "storyBody", lang)}</p>
      </Reveal>
    </section>
  );
}
