const isDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(value).toJSON()?.startsWith(value) === true;

/** Rentang dari alamat halaman. Kosong berarti semua waktu. */
export function readRange(from: unknown, to: unknown) {
  return isDate(from) && isDate(to) && from <= to ? { from, to } : { from: "", to: "" };
}
