import { defineConfig } from 'drizzle-kit';

// `generate` needs no database connection; DATABASE_URL is only used by drizzle-kit studio/introspect.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'postgres://nomorenag:nomorenag@localhost:5432/nomorenag',
  },
  strict: true,
  verbose: true,
});
