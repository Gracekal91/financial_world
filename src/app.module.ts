import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import loggingConfig from './config/logging.config';
import swaggerConfig from './config/swagger.config';
import {
  ThrottlerModule,
  ThrottlerGuard,
} from '@nestjs/throttler';

import securityConfig from './config/security.config';

import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import { envValidationSchema } from './config/env.validation';
import { randomUUID } from 'node:crypto';
import { HealthModule } from './common/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath:
          process.env.NODE_ENV === 'test'
              ? '.env.test'
              : '.env',
      ignoreEnvFile: process.env.NODE_ENV === 'production',
      load: [
        appConfig,
        databaseConfig,
        securityConfig,
        loggingConfig,
        swaggerConfig,
      ],
      validationSchema: envValidationSchema,
      validate: (config: Record<string, unknown>) => {
        const { error, value } = envValidationSchema.validate(config, {
          abortEarly: false,
          allowUnknown: true,
        });

        if (error) {
          throw new Error(`Configuration validation error: ${error.message}`);
        }

        return value;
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
            req: (request) => ({
              id: request.id,
              method: request.method,
            }),

            res: (response) => ({
              statusCode: response.statusCode,
            }),
          },

          transport: config.getOrThrow<boolean>(
              'logging.prettyPrint',
          )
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
  providers: [{
    provide: APP_GUARD,
    useClass: ThrottlerGuard,
  },]
})
export class AppModule {}