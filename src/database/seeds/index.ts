import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../../app.module';

async function seed(): Promise<void> {
    const logger = new Logger('DatabaseSeeder');

    if (!['development', 'test'].includes(process.env.NODE_ENV ?? '')) {
        throw new Error('Seeding is restricted to development and test');
    }

    const app = await NestFactory.createApplicationContext(AppModule);

    try {
        logger.log('Starting database seeding...');

        // Domain-specific seed routines will be registered here.

        logger.log('Database seeding completed.');
    } finally {
        await app.close();
    }
}

seed().catch((error: Error) => {
    console.error(error);
    process.exitCode = 1;
});