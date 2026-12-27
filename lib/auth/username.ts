// Aturan yang sama dipakai di scripts/create-admin.mjs.
export function normalizeUsername(value: string) {
  const name = value.trim().toLowerCase();
  return /^[a-z0-9._-]{3,30}$/.test(name) ? name : null;
}
