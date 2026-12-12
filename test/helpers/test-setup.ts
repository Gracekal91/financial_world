import { config } from 'dotenv';
import { assertTestDatabase } from './test-database.helper';

config({ path: '.env.test' });

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error('Test DATABASE_URL is required');
}

assertTestDatabase(databaseUrl);