import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "in.migunani | Kopi dan karya yang punya cerita",
  description: "Ruang kecil untuk kopi dan karya yang punya cerita.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className="h-full antialiased"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
