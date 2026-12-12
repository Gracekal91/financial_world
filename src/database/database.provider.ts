import { Provider, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import {
    DATABASE_POOL,
    DATABASE_CONNECTION,
} from './database.contants';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';

// Physical database
export const databasePoolProvider: Provider = {
    provide: DATABASE_POOL,
    inject: [ConfigService],

    useFactory: (configService: ConfigService): Pool => {
        const logger = new Logger('DatabasePool');

        const pool = new Pool({
            connectionString: configService.getOrThrow<string>('database.url'),
            max: 10,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 5000,
            query_timeout: 30000,
        });

        pool.on('error', (error: Error) => {
            logger.error(
                `Unexpected database pool error: ${error.message}`,
                error.stack,
            );
        });

        return pool;
    },
};

// For pools
export const databaseConnectionProvider: Provider = {
    provide: DATABASE_CONNECTION,
    inject: [DATABASE_POOL],
    useFactory: (pool: Pool): NodePgDatabase => {
        return drizzle(pool);
    },
};