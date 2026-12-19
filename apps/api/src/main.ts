import { createApp } from './app.factory';
import { loadConfig } from './config/env';

async function bootstrap(): Promise<void> {
  const config = loadConfig(process.env);
  const app = await createApp(config);
  await app.listen({ port: config.PORT, host: config.HOST });
}

bootstrap().catch((error: unknown) => {
  // The app logger may not exist yet (e.g. invalid config), so fall back to stderr.
  console.error(error);
  process.exit(1);
});
