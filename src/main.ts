import { NestFactory, Reflector } from '@nestjs/core';
import { setupSwagger } from './config/setup-swagger';
import {
    VersioningType,
    ValidationPipe,
    ClassSerializerInterceptor,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';

import { AppModule } from './app.module';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        bufferLogs: true,
    });

    app.useLogger(app.get(Logger));

    // Application configuration
    const config = app.get(ConfigService);

    const port = config.getOrThrow<number>('app.port');
    const prefix = config.getOrThrow<string>('app.apiPrefix');
    const corsOrigins = config.getOrThrow<string[]>('app.corsOrigins');

    // Security
    app.use(helmet());

    app.enableCors({
        origin: corsOrigins,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: [
            'Content-Type',
            'Authorization',
            'Idempotency-Key',
        ],
        exposedHeaders: ['X-Request-ID'],
        credentials: false,
        maxAge: 600,
    });

    // Application lifecycle
    app.enableShutdownHooks();

    // API prefix and versioning
    app.setGlobalPrefix(prefix);

    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: '1',
    });

    // Request validation
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: false,
            },
            stopAtFirstError: false,
        }),
    );

    // Response transformation and serialisation
    app.useGlobalInterceptors(
        new ResponseInterceptor(),
        new ClassSerializerInterceptor(app.get(Reflector)),
    );

    // Global exception handling
    app.useGlobalFilters(new GlobalExceptionFilter());

    // Start HTTP server
    setupSwagger(app);

    await app.listen(port);
}

bootstrap();