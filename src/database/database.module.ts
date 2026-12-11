import { Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import {
    databasePoolProvider,
    databaseConnectionProvider,
} from './database.provider';
import {
    DATABASE_POOL,
    DATABASE_CONNECTION,
} from './database.contants';

@Module({
    providers: [
        databasePoolProvider,
        databaseConnectionProvider,
        DatabaseService
    ],
    exports: [
        DATABASE_POOL,
        DATABASE_CONNECTION,
    ],
})
export class DatabaseModule {}