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
        url.pathname !== '/msfw_test'
    ) {
        throw new Error(
            'Unsafe database connection: expected the test database',
        );
    }
}