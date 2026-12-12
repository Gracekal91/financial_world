import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import request from 'supertest';
import type { Pool } from 'pg';

import { DATABASE_POOL } from '../src/database/database.contants';
import { assertTestDatabaseIdentity } from './helpers/test-database.helper';

import { AppModule } from '../src/app.module';
import { configureApplication } from '../src/config/configure-application';

describe('Application (e2e)', () => {
  let app: INestApplication;
  let server: Server;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply the same configuration as the actual API
    configureApplication(app);

    // Initialise the testing application
    await app.init();

    await app.init();

// Verify the actual PostgreSQL database identity
    const pool = app.get<Pool>(DATABASE_POOL);

    await assertTestDatabaseIdentity(pool);

    server = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    // Release application and database resources
    if (app) {
      await app.close();
    }
  });

  describe('Health endpoints', () => {
    it('GET /api/v1/health/live', async () => {
      await request(server)
          .get('/api/v1/health/live')
          .expect(200)
          .expect(({ body }) => {
            expect(body).toMatchObject({
              success: true,
              data: {
                status: 'ok',
              },
            });
          });
    });

    it('GET /api/v1/health/ready', async () => {
      await request(server)
          .get('/api/v1/health/ready')
          .expect(200)
          .expect(({ body }) => {
            expect(body).toMatchObject({
              success: true,
              data: {
                status: 'ok',
                info: {
                  database: {
                    status: 'up',
                  },
                },
              },
            });
          });
    });
  });
});