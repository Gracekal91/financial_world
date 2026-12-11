import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
    CORS_ORIGINS: Joi.string().trim().required(),
    THROTTLE_TTL: Joi.number().integer().positive().default(60000),
    THROTTLE_LIMIT: Joi.number().integer().positive().default(100),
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