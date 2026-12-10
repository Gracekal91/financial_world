import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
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