import { saveTexts } from "@/app/admin/content-actions";
import { Textarea } from "@/components/ui/textarea";
import { textSections, type Content, type Section } from "@/lib/content";
import { ActionForm } from "./action-form";
import { button, card, field } from "./ui";

/** Form satu bagian teks. Isian kosong berarti memakai teks bawaan (terlihat samar di kolomnya). */
export function TextSection({ section, content }: { section: Section; content: Content }) {
  const { title, fields } = textSections[section];

  const input = (name: string, label: string, placeholder: string, long?: boolean) => (
    <label key={name} className="block text-sm">
      {label}
      {long ? (
        <Textarea key={content[name]} name={name} maxLength={500} defaultValue={content[name] ?? ""} placeholder={placeholder || "Kosong: tidak ditampilkan"} className={`${field} mt-1 h-auto min-h-24 py-2.5`} />
      ) : (
        <input key={content[name]} name={name} maxLength={500} defaultValue={content[name] ?? ""} placeholder={placeholder || "Kosong: tidak ditampilkan"} className={`${field} mt-1`} />
      )}
    </label>
  );

  return (
    <ActionForm action={saveTexts} className={`${card} flex flex-col gap-3`}>
      <h2 className="font-semibold">{title}</h2>
      <input type="hidden" name="section" value={section} />
      {fields.map((item) => input(item.key, item.label, item.id, "long" in item && item.long))}
      <details>
        <summary className="cursor-pointer py-2 text-sm font-medium">Terjemahan Inggris (opsional)</summary>
        <div className="mt-1 space-y-3">{fields.map((item) => input(`${item.key}En`, `${item.label} (Inggris)`, item.en, "long" in item && item.long))}</div>
      </details>
      <button type="submit" className={`${button} sm:w-fit`}>Simpan</button>
    </ActionForm>
  );
}
