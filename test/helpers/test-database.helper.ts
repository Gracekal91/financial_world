import type { Pool } from 'pg';

export function assertTestDatabase(databaseUrl: string): void {
    if (process.env.NODE_ENV !== 'test') {
        throw new Error(
            'Database testing requires NODE_ENV=test',
        );
    }

    const url = new URL(databaseUrl);

    if (
        !['postgres:', 'postgresql:'].includes(url.protocol) ||
        url.hostname !== '127.0.0.1' ||
        url.port !== '5434' ||
        url.pathname !== '/msfw_test' ||
        url.username !== 'msfw_test'
    ) {
        throw new Error(
            'Unsafe database connection: expected the test database',
        );
    }
}

export async function assertTestDatabaseIdentity(
    pool: Pool,
): Promise<void> {
    if (process.env.NODE_ENV !== 'test') {
        throw new Error(
            'Database testing requires NODE_ENV=test',
        );
    }

    const result = await pool.query<{
        database: string;
        username: string;
    }>(`
        SELECT
            current_database() AS database,
            current_user AS username
    `);

    const identity = result.rows[0];

    if (
        !identity ||
        identity.database !== 'msfw_test' ||
        identity.username !== 'msfw_test'
    ) {
        throw new Error(
            'Unsafe database identity: expected msfw_test',
        );
    }
}