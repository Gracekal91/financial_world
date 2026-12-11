import {
    Injectable,
    Inject,
    Logger,
    OnModuleInit,
    OnApplicationShutdown,
} from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from './database.contants';

@Injectable()
export class DatabaseService
    implements OnModuleInit, OnApplicationShutdown
{
    private readonly logger = new Logger(DatabaseService.name);

    constructor(
        @Inject(DATABASE_POOL)
        private readonly pool: Pool,
    ) {}

    async onModuleInit(): Promise<void> {
        try {
            const { rows } = await this.pool.query<{
                database: string;
                username: string;
            }>(`
        SELECT
          current_database() AS database,
          current_user AS username
      `);

            this.logger.log(
                `Connected to database: ${rows[0].database} as ${rows[0].username}`,
            );
        } catch (error) {
            this.logger.error('Database connection failed');
            throw error;
        }
    }

    async onApplicationShutdown(): Promise<void> {
        await this.pool.end();

        this.logger.log('Database connection pool closed');
    }
}