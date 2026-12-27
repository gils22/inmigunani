import { defineConfig } from "drizzle-kit";

process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  // Migrasi memakai koneksi langsung, bukan yang pooled.
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED! },
});
