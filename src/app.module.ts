import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';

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
      load: [appConfig, databaseConfig],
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
      DatabaseModule
  ],
})
export class AppModule {}