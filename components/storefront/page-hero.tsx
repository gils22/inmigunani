import Image from "next/image";

const enter = "animate-in fade-in slide-in-from-bottom-6 duration-700 motion-reduce:animate-none";

/** Judul halaman. Dengan `image`, teksnya putih di atas foto. */
export function PageHero({ title, intro, image, imageClassName = "" }: { title: string; intro: string; image?: string; imageClassName?: string }) {
  return (
    <section className={`relative overflow-hidden px-5 text-center ${image ? "flex min-h-[320px] flex-col items-center justify-center py-16 text-white sm:min-h-[460px]" : "bg-[#e4e0da] py-20 sm:py-24"}`}>
      {image && (
        <>
          <Image src={image} alt="" fill preload sizes="100vw" className={`object-cover ${imageClassName}`} />
          {/* Lapisan gelap supaya teks putih terbaca di atas foto apa pun. */}
          <span className="absolute inset-0 bg-black/50" />
        </>
      )}
      <h1 className={`${enter} relative text-4xl font-bold sm:text-[54px] sm:leading-tight`}>{title}</h1>
      <p className={`${enter} relative mx-auto mt-4 max-w-xl text-sm sm:text-lg`}>{intro}</p>
    </section>
  );
}
