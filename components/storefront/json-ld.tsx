/** Data terstruktur untuk mesin pencari (schema.org). */
export function JsonLd({ data }: { data: object }) {
  // "<" di-escape supaya isi dari database tidak bisa menutup tag script.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
