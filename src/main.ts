import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';

import { AppModule } from './app.module';
import { configureApplication } from './config/configure-application';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // Shared application configuration
  configureApplication(app);

  // Application lifecycle
  app.enableShutdownHooks();

  // HTTP server configuration
  const config = app.get(ConfigService);
  const port = config.getOrThrow<number>('app.port');

  // Start HTTP server
  await app.listen(port);
}

bootstrap().catch((error: unknown) => {
  console.error('Application startup failed:', error);
  process.exit(1);
});
