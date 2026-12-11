import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
    name: process.env.APP_NAME,
    port: Number(process.env.PORT ?? 3000),
    environment: process.env.NODE_ENV,
    apiPrefix: process.env.API_PREFIX ?? 'api',

    corsOrigins: (process.env.CORS_ORIGINS ?? '')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
}));