# Development Infrastructure

## 1. Overview

My Small Financial World uses Docker and Docker Compose to provide consistent, isolated and reproducible development environments.

The infrastructure supports local application development, automated testing and containerised application execution.

## 2. Technology Stack

| Technology | Responsibility |
|---|---|
| Docker | Application and database containerisation |
| Docker Compose | Local infrastructure orchestration |
| Node.js 24 | Application runtime |
| Debian Bookworm Slim | Application base image |
| PostgreSQL 17 | Relational database |
| Yarn | Dependency and script management |
| NestJS | Backend application framework |
| Drizzle ORM | Database access and migrations |

## 3. Infrastructure Files

```text
financial_world/
├── Dockerfile
├── .dockerignore
├── docker-compose.yml
├── .env
├── .env.test
├── .env.example
├── drizzle.config.ts
├── package.json
└── yarn.lock
```

## 4. Docker Services

| Service | Container | Host port |
|---|---|---|
| api | msfw-api | 3000 |
| postgres-dev | msfw-postgres-dev | 5433 |
| postgres-test | msfw-postgres-test | 5434 |

The API service uses the optional app profile.

PostgreSQL services can run independently of the API container.

All published service ports are bound to localhost.

## 5. Application Docker Image

The application uses a multi-stage Dockerfile.

### Stage 1 — Builder

- Install application and development dependencies.
- Install native dependency compilation tools.
- Compile TypeScript into JavaScript.

### Stage 2 — Production Dependencies

- Install production dependencies only.
- Remove unnecessary dependency caches.

### Stage 3 — Runtime

- Copy compiled application files.
- Copy production dependencies.
- Execute the application as a non-root user.
- Set NODE_ENV to production.

Image name: `msfw-api:local`

Application entry point:

```bash
node dist/src/main.js
```

The entry point was verified by inspecting the compiled files inside the Docker image.

## 6. Docker Build Context

The .dockerignore file excludes unnecessary and sensitive files from the Docker build context.

Excluded files include:

- Environment files containing credentials.
- Private keys and certificates.
- Local node_modules.
- Previous build output.
- Test files and coverage reports.
- Git repository history.
- Documentation.
- Application logs.
- Editor configurations.

The .env.example file may be included because it must contain placeholders only.

Credentials must never be hardcoded into application source code or Docker images.

## 7. Database Infrastructure

| Property | Development | Testing |
|---|---|---|
| PostgreSQL version | 17 | 17 |
| Database | msfw_dev | msfw_test |
| Host | 127.0.0.1 | 127.0.0.1 |
| Host port | 5433 | 5434 |
| Container port | 5432 | 5432 |
| Network | development | testing |
| Volume | postgres_dev_data | postgres_test_data |

Development and testing databases use independent containers, credentials, networks and persistent volumes.

## 8. Network Architecture

```text
Ubuntu Host
│
├── Development Network
│   ├── msfw-api
│   │   └── Port 3000
│   └── msfw-postgres-dev
│       ├── Host port 5433
│       └── Internal port 5432
│
└── Testing Network
    └── msfw-postgres-test
        ├── Host port 5434
        └── Internal port 5432
```

The containerised API communicates with PostgreSQL using the Docker Compose service hostname:

```text
postgres-dev:5432
```

Locally running NestJS communicates with PostgreSQL through:

```text
127.0.0.1:5433
```

Network separation reduces accidental cross-environment access but does not replace database access controls.

## 9. Environment Configuration

| Property | Local development | Local testing | Docker API |
|---|---|---|---|
| NODE_ENV | development | test | production |
| Environment source | .env | .env.test | Compose injection |
| API port | 3000 | 3001 | 3000 |
| Database host | 127.0.0.1 | 127.0.0.1 | postgres-dev |
| Database port | 5433 | 5434 | 5432 |
| Database | msfw_dev | msfw_test | msfw_dev |
| Logging | Pretty | JSON | JSON |

The Docker API runs a production build against local development infrastructure.

This configuration is not intended for actual production deployment.

## 10. Infrastructure Commands

### Docker application

```bash
yarn docker:build       # Build API image
yarn docker:up          # Build and start API
yarn docker:stop        # Stop API only
yarn docker:logs        # Follow API logs
yarn docker:status      # Show container status
yarn docker:down        # Remove containers and networks
yarn docker:validate    # Validate Compose configuration
```

### Database infrastructure

```bash
yarn db:up              # Start both databases
yarn db:stop            # Stop both databases
yarn db:logs:dev        # Follow development DB logs
yarn db:logs:test       # Follow testing DB logs
```

### Database migrations and management

```bash
yarn db:generate        # Generate database migrations
yarn db:migrate         # Apply development migrations
yarn db:migrate:test    # Apply testing migrations
yarn db:studio          # Open development database studio
yarn db:studio:test     # Open testing database studio
yarn db:seed            # Run development seed entry point
yarn db:seed:test       # Run testing seed entry point
```

### Application execution

```bash
yarn start              # Start NestJS application
yarn start:dev          # Start with hot reload
yarn start:debug        # Start in debug mode
yarn build              # Compile application
yarn start:prod         # Run compiled application
```

### Testing

```bash
yarn test:unit          # Run unit tests
yarn test:watch         # Run tests in watch mode
yarn test:cov           # Generate coverage reports
yarn test:integration   # Run integration tests
yarn test:e2e           # Run end-to-end tests
yarn test:all           # Run all testing categories
```

### Code quality

```bash
yarn lint               # Check and fix linting issues
yarn format             # Format source code
```

## 11. Development Workflows

### Workflow A — Active Development

The recommended daily development workflow.

```bash
yarn docker:stop        # Stop containerised API if running
yarn db:up              # Start PostgreSQL services
yarn start:dev          # Start NestJS with hot reload
```

NestJS runs locally while PostgreSQL runs inside Docker.

### Workflow B — Containerised Application

Stop the locally running NestJS application before starting the container.

```bash
yarn docker:up          # Build and start containerised API
yarn docker:status      # Inspect container status
yarn docker:logs        # Monitor application logs
```

This workflow verifies application behaviour in a deployment-like environment.

### Workflow C — Automated Testing

```bash
yarn db:up              # Start database infrastructure
yarn test:unit          # Run unit tests
yarn test:integration   # Run integration tests
yarn test:e2e           # Run end-to-end tests
```

Integration and E2E testing implementation and verification remain pending.

## 12. Database Persistence

PostgreSQL data is stored in Docker named volumes.

| Operation | Database data |
|---|---|
| Stop containers | Preserved |
| Restart containers | Preserved |
| Rebuild application | Preserved |
| Remove containers | Preserved |
| Docker Compose down | Preserved |
| Docker Compose down -v | Deleted |

The following command is destructive:

```bash
docker compose down -v
```

It must never be executed without explicitly confirming that database data can be permanently deleted.

Persistent volumes are not a substitute for database backups.

## 13. Health Monitoring

PostgreSQL containers use pg_isready health checks.

The API container waits for the development database to become healthy before starting.

Application health endpoints:

```bash
# Check application liveness
curl http://localhost:3000/api/v1/health/live

# Check application readiness
curl http://localhost:3000/api/v1/health/ready
```

Readiness includes PostgreSQL connectivity verification.

An automated Docker health check for the API container itself has not yet been configured.

## 14. Graceful Shutdown

The application infrastructure supports graceful shutdown through:

- NestJS shutdown hooks.
- PostgreSQL connection pool closure.
- Docker init process.
- A 30-second container stop grace period.

Future background workers and message consumers must implement appropriate shutdown procedures.

## 15. Troubleshooting

### Application entry point not found

Inspect the compiled application files:

```bash
docker run --rm --entrypoint sh msfw-api:local \
  -c "find /app/dist -name main.js"
```

The current expected entry point is:

```text
/app/dist/src/main.js
```

### Port already in use

```bash
sudo ss -ltnp | grep :3000
```

Ensure that the local NestJS process and containerised API are not competing for port 3000.

### Database connection failure

```bash
yarn docker:status      # Inspect container status
yarn db:logs:dev        # Inspect development DB logs
yarn docker:logs        # Inspect application logs
```

Verify that the database hostname matches the application execution environment.

### Invalid Docker Compose configuration

```bash
yarn docker:validate    # Validate Compose configuration
```

### Rebuild the application

```bash
yarn docker:up          # Rebuild and restart API
```

## 16. Future Infrastructure

Additional infrastructure will be introduced according to domain requirements.

| Component | Intended responsibility |
|---|---|
| Redis | Caching, distributed rate limiting and coordination |
| Background workers | Asynchronous financial operations |
| WebSocket infrastructure | Real-time simulation updates |
| Object storage | Documents and simulation assets |
| Reverse proxy | Traffic routing and TLS termination |
| Monitoring infrastructure | Metrics, dashboards and alerts |
| Backup infrastructure | Database backup and recovery |

These components are not mandatory dependencies at the current development stage.

## 17. Outstanding Work

- Configure automated API container health checks.
- Define database backup and recovery procedures.
- Configure production infrastructure.
- Introduce production secrets management.
- Define production migration execution procedures.
- Introduce container image vulnerability scanning.
- Pin production base images for reproducible deployments.
- Verify all infrastructure scripts.
- Integrate Docker builds into CI/CD.

## 18. Engineering Principles

1. Maintain consistent development environments.
2. Isolate development and testing infrastructure.
3. Preserve database data across container lifecycles.
4. Never embed credentials in Docker images.
5. Run application containers as non-root users.
6. Prefer reproducible dependency installations.
7. Introduce infrastructure only when required.
8. Separate local infrastructure from production infrastructure.
9. Protect financial data throughout the infrastructure lifecycle.
10. Document operational commands and destructive actions.
