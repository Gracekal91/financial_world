# Database Infrastructure

## 1. Overview

My Small Financial World uses PostgreSQL as its primary relational database and Drizzle ORM for database access, schema definition and migration management.

The database infrastructure is designed to support data integrity, environment isolation, transactional consistency and future financial operations.

## 2. Technology Stack

| Technology | Responsibility |
|---|---|
| PostgreSQL 17 | Relational database |
| Drizzle ORM | Type-safe database access |
| Drizzle Kit | Schema migration management |
| node-postgres (pg) | PostgreSQL driver and connection pooling |
| Docker | Database containerisation |
| NestJS | Dependency injection and lifecycle management |

## 3. Database Environments

| Property | Development | Testing |
|---|---|---|
| Database | msfw_dev | msfw_test |
| Host | 127.0.0.1 | 127.0.0.1 |
| Port | 5433 | 5434 |
| Container | msfw-postgres-dev | msfw-postgres-test |
| Configuration | .env | .env.test |
| Volume | postgres_dev_data | postgres_test_data |

Each environment maintains independent data, persistent storage and migration history.

Production database infrastructure will be defined separately.

## 4. Database Architecture

The DatabaseModule provides shared database infrastructure through NestJS dependency injection.

- DATABASE_POOL: PostgreSQL connection pool.
- DATABASE_CONNECTION: Drizzle ORM instance.
- DatabaseService: Database connectivity verification and lifecycle management.

Domain modules explicitly import DatabaseModule when database access is required.

## 5. Connection Pooling

The current connection pool configuration is:

- Maximum connections: 10 per pool.
- Idle timeout: 30 seconds.
- Connection timeout: 5 seconds.

Unexpected idle connection errors are captured and logged.

Database connectivity is verified during application startup, and connections are gracefully closed during application shutdown.

## 6. Schema Organisation

Database schemas are owned by their respective domains and located within their infrastructure/persistence directories.

Schema files follow the `*.schema.ts` naming convention.

The central `src/database/schema.ts` file is reserved for aggregating domain schemas for runtime database access.

## 7. Migration Management

Drizzle Kit generates SQL migrations from TypeScript schema definitions.

Available commands:

| Command | Purpose |
|---|---|
| yarn db:generate | Generate migrations |
| yarn db:migrate | Apply development migrations |
| yarn db:migrate:test | Apply testing migrations |
| yarn db:studio | Explore development database |
| yarn db:studio:test | Explore testing database |

Migration files must be reviewed before execution and committed to version control.

Applied migrations must not be modified or deleted. Subsequent schema changes must be introduced through new migrations.

Local migration commands validate the target database configuration to reduce accidental execution against incorrect environments.

## 8. Database Seeding

The seeding entry point is located at `src/database/seeds/index.ts`.

Available commands:

- `yarn db:seed`
- `yarn db:seed:test`

Seeding is currently restricted to development and testing environments.

Seed routines should be idempotent and introduced progressively as domain schemas are implemented.

Financial World provisioning is application business logic and must remain separate from database seeding.

## 9. Docker Management

Start database containers:

`docker compose up -d`

Stop database containers:

`docker compose stop`

Remove containers while preserving database volumes:

`docker compose down`

Inspect container status:

`docker compose ps`

Inspect database logs:

`docker compose logs postgres-dev`

Both PostgreSQL containers have health checks configured using pg_isready.

**Warning:** Running `docker compose down -v` removes persistent database volumes and their stored data.

## 10. Database Security and Integrity

- Credentials must never be committed to version control.
- Local database ports are bound to the loopback interface.
- Development and testing databases must remain isolated.
- Financial operations must use atomic database transactions.
- Monetary calculations must avoid floating-point arithmetic.
- Financial transaction retries must prevent duplicate operations.
- Domain modules must not directly modify tables owned by other domains.

Additional security, tenant isolation, backup and recovery mechanisms will be introduced during subsequent implementation phases.

## 11. Implementation Status

The foundational database infrastructure is established.

Development migration execution and database connectivity have been verified. Testing database connectivity has also been verified.

Domain schemas, actual seed data, production infrastructure and advanced financial integrity mechanisms remain pending.