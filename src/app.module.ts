import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { randomUUID } from 'node:crypto';

import type { ValidationResult } from 'joi';
import type { SerializedRequest, SerializedResponse } from 'pino';

import { DatabaseModule } from './database/database.module';
import { HealthModule } from './common/health/health.module';

import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import securityConfig from './config/security.config';
import loggingConfig from './config/logging.config';
import swaggerConfig from './config/swagger.config';
import { envValidationSchema } from './config/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
      ignoreEnvFile: process.env.NODE_ENV === 'production',

      load: [
        appConfig,
        databaseConfig,
        securityConfig,
        loggingConfig,
        swaggerConfig,
      ],

      validate: (config: Record<string, unknown>): Record<string, unknown> => {
        const result: ValidationResult<Record<string, unknown>> =
          envValidationSchema.validate(config, {
            abortEarly: false,
            allowUnknown: true,
          });

        if (result.error) {
          throw new Error(
            `Configuration validation error: ${result.error.message}`,
          );
        }

        return result.value;
      },
    }),

    LoggerModule.forRootAsync({
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        pinoHttp: {
          level: config.getOrThrow<string>('logging.level'),

          autoLogging: true,

          genReqId: (_request, response) => {
            const requestId = randomUUID();

            response.setHeader('X-Request-ID', requestId);

            return requestId;
          },

          redact: {
            paths: [
              'req.headers.authorization',
              'req.headers.cookie',
              'req.headers["x-api-key"]',
              'req.headers["idempotency-key"]',
              'res.headers["set-cookie"]',

              'password',
              'passwordHash',
              'accessToken',
              'refreshToken',
              'token',
              'secret',
              'apiKey',
              'encryptionKey',
              'databaseUrl',

              '*.password',
              '*.passwordHash',
              '*.accessToken',
              '*.refreshToken',
              '*.token',
              '*.secret',
              '*.apiKey',
              '*.encryptionKey',
              '*.databaseUrl',
            ],

            censor: '[REDACTED]',
          },

          serializers: {
            req: (request: SerializedRequest) => ({
              id: request.id,
              method: request.method,
            }),

            res: (response: SerializedResponse) => ({
              statusCode: response.statusCode,
            }),
          },

          transport: config.getOrThrow<boolean>('logging.prettyPrint')
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  singleLine: true,
                  translateTime: 'SYS:standard',
                },
              }
            : undefined,
        },
      }),
    }),

    HealthModule,

    DatabaseModule,

    ThrottlerModule.forRootAsync({
      inject: [ConfigService],

      useFactory: (config: ConfigService) => [
        {
          ttl: config.getOrThrow<number>('security.throttle.ttl'),
          limit: config.getOrThrow<number>('security.throttle.limit'),
        },
      ],
    }),
  ],

  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
