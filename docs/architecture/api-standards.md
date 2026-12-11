# API Standards

## 1. Overview

My Small Financial World exposes RESTful APIs using NestJS. All API endpoints must follow consistent conventions to ensure maintainability, security, interoperability and predictable integration with external financial applications.

## 2. API Versioning

The application uses URI-based versioning.

- Global prefix: `/api`
- Default version: `1`
- Base URL: `/api/v1`

Breaking API changes should be introduced through new API versions.

## 3. Endpoint Naming

- Use plural nouns for resources.
- Use lowercase letters and kebab-case.
- Use nested resources where ownership relationships exist.
- Use explicit action endpoints for business operations that cannot naturally be represented by CRUD.

Examples:

- `POST /api/v1/worlds`
- `GET /api/v1/worlds/:worldId`
- `GET /api/v1/worlds/:worldId/bcc/currencies`
- `POST /api/v1/worlds/:worldId/bcc/rtgs/payments`

## 4. HTTP Methods

| Method | Responsibility | Default success status |
|---|---|---|
| GET | Retrieve resources | 200 |
| POST | Create resources | 201 |
| PUT | Replace resources | 200 |
| PATCH | Partially update resources | 200 |
| DELETE | Delete eligible resources | 204 |

Posted financial records must not be deleted or directly modified.

## 5. Request Validation

All incoming requests are subject to the global NestJS ValidationPipe when appropriate DTO metadata is available.

Configuration:

- whitelist: true
- forbidNonWhitelisted: true
- transform: true
- enableImplicitConversion: false
- stopAtFirstError: false

Unexpected request properties are rejected.

DTO validation handles input structure. Business rules and financial invariants are enforced separately within the domain layer.

## 6. DTO Conventions

DTOs belong to the presentation layer of their respective domains.

Naming conventions:

- CreateWorldDto
- UpdateWorldDto
- WorldResponseDto
- FindWorldsQueryDto
- ApproveLicenceDto

Request DTOs must use classes with explicit validation decorators.

Request DTOs, response DTOs, domain entities and persistence schemas must remain separate.

Reusable DTOs are located in `src/common/dto/`.

## 7. Successful Responses

Successful JSON responses follow a standard envelope containing:

- success: true
- data: the response payload or null
- timestamp: UTC ISO 8601 timestamp

The global ResponseInterceptor automatically constructs this envelope.

Controllers must not manually duplicate response wrapping.

HTTP 204 responses must not contain a response body. Streaming, file downloads and external protocol-specific responses may require separate handling.

## 8. Error Responses

Error responses contain:

- success: false
- statusCode: HTTP status code
- code: machine-readable error identifier
- message: human-readable error description
- errors: array of additional error messages
- path: request path
- timestamp: UTC ISO 8601 timestamp

The GlobalExceptionFilter is responsible for constructing standard HTTP error responses.

Internal server errors must not expose stack traces, credentials or implementation details.

## 9. Domain Exceptions

DomainException provides a framework-independent representation of business failures.

Domain exceptions contain a machine-readable code and a descriptive message.

The HTTP exception filter translates recognised domain exceptions into appropriate HTTP responses.

Initial error mappings:

| Error code | HTTP status |
|---|---|
| INSUFFICIENT_FUNDS | 422 |
| ACCOUNT_SUSPENDED | 409 |
| INSTITUTION_NOT_LICENSED | 403 |
| UNSUPPORTED_CURRENCY | 422 |
| WORLD_NOT_FOUND | 404 |

Unrecognised domain exception codes default to HTTP 500.

These mappings may evolve during domain implementation.

## 10. Pagination

Standard collection endpoints use offset-based pagination.

| Parameter | Default |
|---|---|
| page | 1 |
| limit | 20 |
| sortOrder | desc |

The maximum page size is 100 records.

Pagination responses contain an items array and metadata:

- page
- limit
- totalItems
- totalPages
- hasNextPage
- hasPreviousPage

Filtering and permitted sorting fields are defined by individual domains.

Database queries must use deterministic sorting with a unique tie-breaker.

Cursor-based pagination may be introduced for large financial transaction histories and ledger records.

## 11. API Serialisation

The ClassSerializerInterceptor serialises response DTOs before the ResponseInterceptor wraps the result.

Response DTOs should explicitly allowlist exposed properties using class-transformer decorators.

Raw database records must not be returned directly.

| Data type | API representation |
|---|---|
| Identifiers | String |
| Monetary amounts | Decimal string |
| Currency codes | String |
| Dates | ISO 8601 UTC |
| Boolean values | JSON boolean |
| Nullable values | null |

Database bigint values must be explicitly converted into JSON-compatible representations.

Sensitive credentials, password hashes and internal secrets must never be exposed.

## 12. Financial API Requirements

Financial endpoints must enforce the following principles:

- Idempotency for financial write operations.
- Atomicity for related financial operations.
- Immutability of posted ledger entries.
- Compensating transactions for financial reversals.
- Exact monetary arithmetic.
- Financial World isolation.
- Appropriate authorisation and access control.

These requirements must be implemented and tested within the relevant financial domains.

## 13. Common Infrastructure

Reusable API infrastructure is located in:

- `src/common/dto/`
- `src/common/interfaces/`
- `src/common/interceptors/`
- `src/common/filters/`
- `src/common/exceptions/`
- `src/common/utils/`

Global API configurations are registered in `src/main.ts`.

## 14. Implementation Status

Foundational API standards and reusable components have been established.

Domain-specific endpoints, authentication, authorisation, OpenAPI documentation, financial safeguards and automated API tests will be introduced during subsequent implementation phases.

Special response handling for streaming, file downloads and external financial protocols remains pending.