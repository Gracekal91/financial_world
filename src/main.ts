import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableShutdownHooks();

  const config = app.get(ConfigService);

  const port = config.getOrThrow<number>('app.port');
  const prefix = config.getOrThrow<string>('app.apiPrefix');

  app.setGlobalPrefix(prefix);

  await app.listen(port);
}

bootstrap();