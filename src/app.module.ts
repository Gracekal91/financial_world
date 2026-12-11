import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import {
  ThrottlerModule,
  ThrottlerGuard,
} from '@nestjs/throttler';

import securityConfig from './config/security.config';

import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import { envValidationSchema } from './config/env.validation';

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
      load: [appConfig, databaseConfig, securityConfig],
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