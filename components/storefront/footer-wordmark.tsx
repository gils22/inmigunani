"use client";

import { Bean, CakeSlice, Coffee, Shirt } from "lucide-react";
import { useRef, type PointerEvent } from "react";

const stickers = [
  { icon: Coffee, position: "left-[7%] -top-[14%]", tilt: "-rotate-12" },
  { icon: Bean, position: "left-[27%] -bottom-[16%]", tilt: "rotate-12" },
  { icon: Shirt, position: "right-[29%] -top-[18%]", tilt: "rotate-6" },
  { icon: CakeSlice, position: "right-[5%] -bottom-[12%]", tilt: "-rotate-6" },
];

const REACH = 140; // jarak kursor (px) yang mulai mendorong stiker

/** Tulisan besar selebar footer dengan stiker yang menghindari kursor. */
export function FooterWordmark() {
  const items = useRef<(HTMLSpanElement | null)[]>([]);

  function push(event: PointerEvent) {
    // Layar sentuh dan pengguna tanpa animasi: stiker diam.
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const item of items.current) {
      if (!item) continue;
      // Diukur dari pembungkusnya, yang tidak ikut bergeser.
      const box = item.parentElement!.getBoundingClientRect();
      const x = box.left + box.width / 2 - event.clientX;
      const y = box.top + box.height / 2 - event.clientY;
      const distance = Math.hypot(x, y) || 1;
      const force = Math.max(0, 1 - distance / REACH) * 70;
      item.style.translate = `${(x / distance) * force}px ${(y / distance) * force}px`;
    }
  }

  function rest() {
    for (const item of items.current) if (item) item.style.translate = "";
  }

  return (
    <div onPointerMove={push} onPointerLeave={rest} className="relative py-10 sm:py-16">
      <div className="relative">
        {/* textLength: tulisan selalu pas selebar layar. */}
        <svg viewBox="0 0 1000 150" role="img" aria-label="IN.MIGUNANI" className="block w-full fill-[#f4efe9]">
          <text x="0" y="132" textLength="1000" lengthAdjust="spacingAndGlyphs" className="text-[180px] font-bold">IN.MIGUNANI</text>
        </svg>
        {stickers.map(({ icon: Icon, position, tilt }, index) => (
          <span key={index} aria-hidden="true" className={`absolute ${position}`}>
            <span ref={(node) => { items.current[index] = node; }} className="block transition-[translate] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
              <span className={`flex size-11 items-center justify-center rounded-full border-2 border-black bg-[#d4b8a8] text-black shadow-lg sm:size-20 lg:size-24 ${tilt}`}>
                <Icon className="size-1/2" strokeWidth={1.75} />
              </span>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
