# Configuration management

## Setup completed in discussion
Yarn, @nestjs/config and Joi. The user confirmed the custom validation callback resolved the earlier TypeScript issue; repository files and startup tests have not been inspected.

```sh
yarn add @nestjs/config joi
```

## Files
- src/config/app.config.ts: registerAs('app', ...) for name, port, environment and apiPrefix.
- src/config/database.config.ts: registerAs('database', ...) for URL.
- src/config/env.validation.ts: Joi environment schema.
- src/app.module.ts: global ConfigModule registration.
- src/main.ts: ConfigService consumption for port and API prefix.

## Environment contract
| Variable | Requirement |
|---|---|
| NODE_ENV | development, test or production; default development |
| APP_NAME | Required nonempty string |
| PORT | Integer 1–65535; default 3000 |
| API_PREFIX | String; default api |
| DATABASE_URL | Required PostgreSQL URI |

Example local configuration (replace placeholders):
```dotenv
NODE_ENV=development
APP_NAME="My Small Financial World"
PORT=3000
API_PREFIX=api
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/msfw
```

## Registration
```ts
ConfigModule.forRoot({
  isGlobal: true,
  cache: true,
  envFilePath: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
  ignoreEnvFile: process.env.NODE_ENV === 'production',
  load: [appConfig, databaseConfig],
  validate: (config: Record<string, unknown>) => {
    const { error, value } = envValidationSchema.validate(config, {
      abortEarly: false,
      allowUnknown: true,
    });
    if (error) throw new Error(`Configuration validation error: ${error.message}`);
    return value;
  },
});
```

The custom callback replaces validationSchema and validationOptions. Joi reports invalid configuration at startup (fail fast). ConfigService.getOrThrow retrieves required values; its generic type is not runtime validation.

## Environments and secrets
Development uses .env; testing uses .env.test with a separate database; production receives injected variables. Set NODE_ENV before startup to select the correct environment. Runtime variables may override file values. Verify the test database target before destructive tests.

Commit .env.example only. Ignore .env and .env.* with an exception for .env.example. Never commit real credentials. Production secret storage remains pending.

## Adding a variable
Update the example file, Joi schema, relevant namespace and documentation. Consume through ConfigService rather than reading process.env in business modules.

## Verification
Run yarn start:dev; set PORT=invalid and restart to verify startup rejection; restore the valid port. Verify missing required variables and test environment selection. Database connectivity is a separate next step.
