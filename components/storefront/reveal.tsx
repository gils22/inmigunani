"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Memudar masuk sambil naik saat elemen ter-scroll ke layar. Gayanya ada di globals.css.
export function Reveal({
  children,
  className,
  delay = 0,
  appear = false,
  zoom = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Tetap beranimasi walau sudah terlihat saat halaman dibuka. */
  appear?: boolean;
  /** Masuk sambil membesar, untuk gambar besar. */
  zoom?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Yang sudah terlihat dibiarkan, supaya tidak berkedip saat halaman dibuka.
    if (!appear && element.getBoundingClientRect().top < window.innerHeight) return;

    element.dataset.reveal = "hidden";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.reveal = "shown";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      delete element.dataset.reveal;
    };
  }, [appear]);

  return (
    // appear: disembunyikan sejak dari server, supaya tidak berkedip sebelum animasinya mulai.
    <div ref={ref} data-reveal={appear ? "hidden" : undefined} data-zoom={zoom || undefined} className={className} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
