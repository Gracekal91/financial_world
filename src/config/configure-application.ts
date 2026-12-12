import {
    VersioningType,
    ValidationPipe,
    ClassSerializerInterceptor,
} from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';

import { ResponseInterceptor } from '../common/interceptors/response.interceptor';
import { GlobalExceptionFilter } from '../common/filters/global-exception.filter';
import { setupSwagger } from './setup-swagger';

export function configureApplication(
    app: INestApplication,
): void {
    // Application logging
    app.useLogger(app.get(Logger));

    // Application configuration
    const config = app.get(ConfigService);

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

    // API documentation
    setupSwagger(app);
}