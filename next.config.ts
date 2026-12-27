import type { NextConfig } from "next";

// Foto unggahan disimpan di Neon Object Storage.
const storage = process.env.AWS_ENDPOINT_URL_S3;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: storage ? [{ protocol: "https", hostname: new URL(storage).hostname, pathname: "/products/**" }] : [],
    // Sebagian jaringan lokal menerjemahkan alamat storage ke IP privat, yang ditolak Next. Hanya untuk `next dev`.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
  },
  // Foto sudah diperkecil di browser; batas bawaan 1 MB terlalu kecil untuk PNG.
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
