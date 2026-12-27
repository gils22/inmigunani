import Image from "next/image";
import ProductRail from "@/components/display/product-rail";

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <header className="mx-auto flex w-full max-w-7xl items-center px-5 py-5 sm:px-8 lg:px-12">
        <a href="#koleksi" className="text-lg font-semibold tracking-[0.16em]">
          <Image
            src="/logo.png"
            alt="in.migunani"
            width={180}
            height={60}
            priority
            className="h-auto w-[150px] sm:w-[180px]"
          />
        </a>
      </header>

      <section
        id="koleksi"
        aria-label="Koleksi produk in.migunani"
        className="mx-auto max-w-7xl border-t border-neutral-100 px-2 sm:px-8 lg:px-12"
      >
        <div className="h-[570px] sm:h-[660px] lg:h-[700px]">
          <ProductRail
            eyebrow=""
            heading="in.migunani"
            caption=""
            // TODO: sesuaikan harga jika data produk final sudah tersedia.
            items={[
              {
                name: "Kaos in.migunani - Putih",
                kind: "tee",
                color: "#F2F1ED",
                tag: "Rp 185.000",
                description: "",
                details: [
                  "IN.MIGUNANI - 01",
                  "Cotton Japan Aloe - Plastisol",
                  "White Netral",
                  "Size Oversized",
                ],
                sizes: [
                  { size: "S", quantity: 6 },
                  { size: "M", quantity: 10 },
                  { size: "L", quantity: 10 },
                  { size: "XL", quantity: 6 },
                  { size: "XXL", quantity: 4 },
                ],
                image: "/products/02-putih/putih-depan.png",
                backImage: "/products/02-putih/putih-belakang.png",
                sideImage: "/products/02-putih/putih-samping.png",
                // TODO: ganti crop contoh ini dan tambahkan foto close-up lain ke array.
                detailImages: ["/products/02-putih/detail-contoh.png"],
              },
              {
                name: "Kaos in.migunani - Hitam",
                kind: "tee",
                color: "#343633",
                tag: "Rp 185.000",
                description: "",
                details: [
                  "IN.MIGUNANI - 02",
                  "Cotton Japan Aloe - Plastisol",
                  "Black Netral",
                  "Size Oversized",
                ],
                sizes: [
                  { size: "S", quantity: 6 },
                  { size: "M", quantity: 10 },
                  { size: "L", quantity: 10 },
                  { size: "XL", quantity: 6 },
                  { size: "XXL", quantity: 4 },
                ],
                image: "/products/01-hitam/hitam-depan.png",
                backImage: "/products/01-hitam/hitam-belakang.png",
                sideImage: "/products/01-hitam/hitam-samping.png",
                // TODO: ganti crop contoh ini dan tambahkan foto close-up lain ke array.
                detailImages: ["/products/01-hitam/detail-contoh.png"],
              },
            ]}
            buttonText=""
            autoplay={false}
            hanger="none"
            theme="light"
            background="#ffffff"
          />
        </div>
      </section>
    </main>
  );
}
