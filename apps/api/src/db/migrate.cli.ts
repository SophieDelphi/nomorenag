import { loadConfig } from '../config/env';
import { runMigrations } from './migrate';

async function main(): Promise<void> {
  const config = loadConfig(process.env);
  const started = Date.now();
  await runMigrations(config.DATABASE_URL);
  console.log(`migrations applied in ${Date.now() - started} ms`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
