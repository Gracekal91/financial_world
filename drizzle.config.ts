import { defineConfig } from 'drizzle-kit';
import { config } from 'dotenv';

const environment = process.env.NODE_ENV ?? 'development';

if (!['development', 'test'].includes(environment)) {
    throw new Error(`Unsupported migration environment: ${environment}`);
}

config({
    path: environment === 'test' ? '.env.test' : '.env',
});

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error('DATABASE_URL is required');
}

const url = new URL(databaseUrl);

const expectedDatabase = environment === 'test'
    ? 'msfw_test'
    : 'msfw_dev';

const expectedPort = environment === 'test'
    ? '5434'
    : '5433';

if (
    url.pathname !== `/${expectedDatabase}` ||
    url.port !== expectedPort ||
    url.hostname !== '127.0.0.1'
) {
    throw new Error(
        `Database configuration mismatch for ${environment}`,
    );
}

export default defineConfig({
    dialect: 'postgresql',
    schema: './src/**/*.schema.ts',
    out: './drizzle',
    dbCredentials: {
        url: databaseUrl,
    },
    strict: true,
    verbose: true,
});