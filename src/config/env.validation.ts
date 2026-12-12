import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
    CORS_ORIGINS: Joi.string().trim().required(),
    THROTTLE_TTL: Joi.number().integer().positive().default(60000),
    THROTTLE_LIMIT: Joi.number().integer().positive().default(100),
    JWT_SECRET: Joi.string().min(32).required(),
    JWT_ACCESS_TTL: Joi.number().integer().positive().default(900),
    JWT_ISSUER: Joi.string().trim().required(),
    JWT_AUDIENCE: Joi.string().trim().required(),
    LOG_LEVEL: Joi.string()
        .valid('fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent')
        .default('info'),
    SWAGGER_ENABLED: Joi.boolean().default(false),
    ENCRYPTION_KEY: Joi.string()
        .hex()
        .length(64)
        .required(),
    NODE_ENV: Joi.string()
        .valid('development', 'test', 'production')
        .default('development'),

    APP_NAME: Joi.string().required(),

    PORT: Joi.number()
        .integer()
        .min(1)
        .max(65535)
        .default(3000),

    API_PREFIX: Joi.string().default('api'),

    DATABASE_URL: Joi.string()
        .uri({ scheme: ['postgres', 'postgresql'] })
        .required(),
});