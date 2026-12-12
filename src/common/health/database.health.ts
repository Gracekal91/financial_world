import { Inject, Injectable } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';
import type { Pool } from 'pg';

import { DATABASE_POOL } from '../../database/database.contants';

@Injectable()
export class DatabaseHealthIndicator {
    constructor(
        @Inject(DATABASE_POOL)
        private readonly pool: Pool,
        private readonly healthIndicatorService: HealthIndicatorService,
    ) {}

    async isHealthy(key: string) {
        const indicator = this.healthIndicatorService.check(key);

        try {
            await this.pool.query('SELECT 1');

            return indicator.up();
        } catch {
            return indicator.down();
        }
    }
}