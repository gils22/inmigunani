// Membuat akun admin dashboard. Jalankan di terminal sendiri: npm run admin:create
// Pendaftaran akun ditutup, jadi script ini membukanya sebentar lewat Neon CLI (harus sudah login).
import { execSync } from "node:child_process";
import { createInterface } from "node:readline";
import { neon } from "@neondatabase/serverless";

process.loadEnvFile(".env.local");

const rl = createInterface({ input: process.stdin, output: process.stdout });
let hidden = false;
const write = rl._writeToOutput.bind(rl);
rl._writeToOutput = (value) => write(hidden && !value.includes("\n") ? "" : value);
const ask = (question, secret = false) =>
  new Promise((resolve) => {
    rl.question(question, (answer) => {
      hidden = false;
      resolve(answer.trim());
    });
    hidden = secret;
  });

const username = (await ask("Username admin (3-30 huruf/angka): ")).toLowerCase();
const password = await ask("Password (minimal 8 karakter, tidak ditampilkan): ", true);
rl.close();

// Aturannya sama dengan lib/auth/username.ts. Email internal ini tidak pernah dikirimi apa pun.
if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
  console.error("\nUsername hanya boleh huruf, angka, titik, garis bawah, atau strip (3-30).");
  process.exit(1);
}
const email = `${username}@admin.inmigunani.local`;

async function call(path, body) {
  const response = await fetch(`${process.env.NEON_AUTH_BASE_URL}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" },
    body: JSON.stringify(body),
  });
  return { ok: response.ok, data: await response.json().catch(() => null) };
}

const branch = process.env.NEON_BRANCH_ID || process.env.NEON_BRANCH;
if (!branch || !/^[\w./-]+$/.test(branch)) {
  console.error("\nNEON_BRANCH belum ada di .env.local.");
  process.exit(1);
}
const signUp = (closed) => execSync(`neon neon-auth config email-password update --branch ${branch} --disable-sign-up=${closed}`, { stdio: "ignore" });

let result;
try {
  signUp(false);
  result = await call("sign-up/email", { email, password, name: username });
} catch {
  console.error("\nTidak bisa mengatur Neon Auth. Pastikan Neon CLI terpasang dan sudah login (neon auth).");
} finally {
  try {
    signUp(true);
  } catch {
    console.error("\nPERINGATAN: pendaftaran mungkin masih terbuka. Tutup lewat Neon Console → Auth.");
  }
}
if (!result) process.exit(1);
// Akun sudah ada: masuk untuk mengambil id-nya.
if (!result.ok) result = await call("sign-in/email", { email, password });
if (!result.ok || !result.data?.user?.id) {
  console.error("\nGagal:", result.data?.message ?? "periksa username dan password.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
await sql`insert into admins (user_id, username) values (${result.data.user.id}, ${username}) on conflict do nothing`;
console.log("\nAkun admin siap. Login di /admin/login");
