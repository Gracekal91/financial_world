# Testing Strategy

## 1. Overview

My Small Financial World uses a layered testing strategy to ensure application reliability, financial integrity, security and isolation between simulated financial worlds.

Testing is organised into three categories:

- Unit testing.
- Integration testing.
- End-to-end testing.

Jest is the primary testing framework, with Supertest intended for HTTP end-to-end testing.

## 2. Directory Structure

```text
src/
├── common/
│   └── **/*.spec.ts
└── modules/
    └── **/*.spec.ts

test/
├── factories/
├── fixtures/
├── helpers/
│   ├── test-database.helper.ts
│   └── test-setup.ts
├── integration/
├── app.e2e-spec.ts
├── jest-integration.json
└── jest-e2e.json
```

Unit tests are colocated with their source files.

Integration and end-to-end tests are maintained separately under the test directory.

## 3. Testing Conventions

| Test category | File suffix |
|---|---|
| Unit | .spec.ts |
| Integration | .integration-spec.ts |
| End-to-end | .e2e-spec.ts |

Tests should be deterministic, independent, readable and repeatable.

## 4. Unit Testing

Unit tests verify individual components without requiring external infrastructure.

Primary targets include:

- Domain entities and business rules.
- Financial calculations.
- Application services.
- Utility functions.
- Validation logic.
- Security services.
- Permission evaluation.

Repositories and external dependencies should be mocked where appropriate.

## 5. Integration Testing

Integration tests verify interactions between application components and real infrastructure.

Primary targets include:

- PostgreSQL repositories.
- Database constraints.
- Transaction management.
- Ledger consistency.
- Concurrent balance updates.
- Financial operation idempotency.
- Database-level world isolation.

Integration tests initially execute using one Jest worker to reduce interference between test suites.

## 6. End-to-End Testing

End-to-end tests verify complete HTTP request flows.

Primary targets include:

- Authentication and authorisation.
- Request validation.
- API versioning.
- Response formatting.
- Exception handling.
- Financial world management.
- Financial transaction processing.
- Rate limiting.
- Cross-world access prevention.

The production bootstrap and E2E application must eventually share the same application configuration.

Shared application configuration refactoring and E2E verification remain pending.

## 7. Database Environments

| Environment | Database | Port |
|---|---|---|
| Development | msfw_dev | 5433 |
| Testing | msfw_test | 5434 |

Both environments use independent PostgreSQL containers and persistent volumes.

Automated database tests must never execute against development or production databases.

## 8. Database Safety

The test database helper validates:

- NODE_ENV is set to test.
- The connection protocol is PostgreSQL.
- The hostname is 127.0.0.1.
- The port is 5434.
- The database name is msfw_test.

Integration and E2E Jest configurations load the shared test setup file before executing test suites.

The current helper validates the connection URL only. Server-side database identity verification must be introduced before destructive cleanup operations.

## 9. Test Database Lifecycle

The intended lifecycle is:

1. Load testing environment variables.
2. Validate database configuration.
3. Verify database identity.
4. Apply database migrations.
5. Prepare test data.
6. Execute tests.
7. Clean up test records.
8. Close database connections.

Automated migrations, fixture preparation and cleanup will be implemented alongside domain schemas.

## 10. Fixtures and Factories

Fixtures provide fixed and predictable test data.

Factories generate valid domain objects with configurable property overrides.

Future factories will include:

- Users.
- Financial worlds.
- Institutions.
- Currencies.
- Ledger accounts.
- Settlement accounts.
- Financial transactions.

All test data must be synthetic.

Actual customer information, production credentials and confidential banking records must never be used.

## 11. Execution Commands

| Command | Purpose |
|---|---|
| yarn test | Run unit tests |
| yarn test:unit | Run unit tests explicitly |
| yarn test:watch | Run tests in watch mode |
| yarn test:cov | Generate coverage reports |
| yarn test:integration | Run integration tests |
| yarn test:e2e | Run end-to-end tests |
| yarn test:all | Run all testing categories |

Test suites must not silently succeed when expected test files are missing.

## 12. Code Coverage

Coverage reports are generated in text, LCOV and HTML formats.

Proposed coverage targets:

| Component | Target |
|---|---|
| Overall application | 80% |
| Financial calculations | 95% or higher |
| Central bank ledger | 95% or higher |
| Settlement and RTGS | 95% or higher |
| Authentication and authorisation | 90% or higher |
| General application services | 80% |

Coverage thresholds will be enforced progressively as business functionality is implemented.

Coverage percentages alone do not guarantee financial correctness.

## 13. Financial Testing Requirements

Financial domain tests must verify:

- Double-entry accounting invariants.
- Exact monetary arithmetic.
- Currency consistency.
- Insufficient funds handling.
- Transaction atomicity.
- Transaction rollback.
- Concurrent balance protection.
- Duplicate transaction prevention.
- Journal entry immutability.
- Reversal operations.
- Settlement liquidity management.
- Financial world isolation.

## 14. Security Testing Requirements

Security tests must verify:

- Invalid and expired access tokens.
- Unauthenticated requests.
- Insufficient permissions.
- Cross-world access attempts.
- Password hashing and verification.
- Encryption and tampering detection.
- Sensitive data exposure.
- Rate-limit enforcement.

## 15. Outstanding Work

- Verify existing Jest and Supertest dependencies.
- Verify unit test execution and coverage configuration.
- Implement shared application bootstrap configuration.
- Update and verify the existing E2E test.
- Implement automated test database lifecycle management.
- Implement server-side database identity verification.
- Create domain-specific fixtures and factories.
- Introduce financial concurrency tests.
- Enforce coverage thresholds.
- Integrate automated testing into CI/CD.

## 16. Testing Principles

1. Test business behaviour rather than implementation details.
2. Keep tests independent and deterministic.
3. Never use production databases for testing.
4. Test failure scenarios as thoroughly as successful operations.
5. Prioritise financial integrity and security.
6. Introduce tests alongside business functionality.
7. Treat financial invariants as mandatory correctness requirements.
