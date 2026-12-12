# Logging and Observability

## 1. Overview

My Small Financial World uses structured logging and application health monitoring to improve system reliability, operational visibility and troubleshooting.

The observability architecture must support the monitoring of individual financial institutions, central bank operations, payment infrastructure and interactions between financial worlds.

## 2. Technology Stack

| Technology | Responsibility |
|---|---|
| Pino | Structured application logging |
| nestjs-pino | NestJS logging integration |
| pino-http | HTTP request logging |
| pino-pretty | Development log formatting |
| NestJS Terminus | Application health monitoring |
| Node.js Crypto | Request identifier generation |

## 3. Logging Configuration

Logging configuration is managed through:

- src/config/logging.config.ts
- src/config/env.validation.ts
- src/app.module.ts
- Environment variables.

The LOG_LEVEL environment variable controls logging verbosity.

| Environment | Default level | Format |
|---|---|---|
| Development | info | Human-readable |
| Testing | warn | Structured JSON |
| Production | info | Structured JSON |

Production logging must remain compatible with external log aggregation platforms.

## 4. Logging Levels

| Level | Purpose |
|---|---|
| trace | Detailed execution information |
| debug | Development and troubleshooting |
| info | Normal application operations |
| warn | Unexpected but recoverable conditions |
| error | Failed operations |
| fatal | Critical application failures |
| silent | Disable logging |

## 5. Request Identification and Correlation

Every HTTP request passing through the logging middleware receives a server-generated UUID.

The identifier is:

- Associated with the request logging context.
- Returned through the X-Request-ID response header.
- Included in API error responses when available.
- Accessible to authorised frontend origins through CORS.

Request identifiers must not be confused with financial transaction identifiers or idempotency keys.

The request ID currently serves as the initial correlation identifier within the modular monolith.

Explicit correlation propagation across background jobs, asynchronous events and external services will be implemented when required.

## 6. Sensitive Data Protection

Sensitive information must never be intentionally written to application logs.

Examples include:

- Passwords and password hashes.
- Access and refresh tokens.
- API keys.
- Encryption keys.
- Database connection strings.
- Authentication headers.
- Session cookies.
- Confidential customer information.

Pino redaction provides additional protection for configured structured object paths.

HTTP serializers restrict logged request and response information to approved properties.

Redaction does not guarantee protection against secrets embedded in arbitrary strings, exception messages or unconfigured nested objects.

Developers remain responsible for preventing sensitive data exposure.

## 7. HTTP Request Logging

Automatic HTTP request logging captures operational information such as:

- Request identifier.
- HTTP method.
- HTTP response status.
- Response duration.

Request bodies, headers, URLs and query parameters are excluded from the configured request serializer.

Additional HTTP logging fields must be reviewed before being introduced.

## 8. Error Tracking

The GlobalExceptionFilter centralises HTTP exception handling.

Its responsibilities include:

- Classifying exceptions.
- Mapping domain errors to HTTP status codes.
- Producing consistent API error responses.
- Associating failures with request identifiers.
- Logging server-side failures.
- Preventing exposure of internal error details.

Unexpected server errors are logged using structured event information.

Raw exception messages and stack traces are currently excluded from the global filter's structured failure logs.

Secure diagnostic logging and external error aggregation remain future improvements.

## 9. Application Health Checks

| Endpoint | Responsibility |
|---|---|
| GET /api/v1/health/live | Application liveness |
| GET /api/v1/health/ready | Application readiness |

### Liveness

Determines whether the application is running and capable of responding to requests.

Liveness does not depend on PostgreSQL availability.

### Readiness

Determines whether the application is ready to process requests.

The current readiness indicator checks PostgreSQL connectivity using the existing database connection pool and a lightweight SELECT 1 query.

A failed readiness check returns HTTP 503.

Future readiness checks may include Redis, message brokers and other critical dependencies.

## 10. Database Monitoring

The database infrastructure currently provides:

- Startup connectivity verification.
- Connection pool error logging.
- Graceful connection pool shutdown.
- PostgreSQL readiness checks.
- Connection acquisition timeout.
- Client-side query timeout.

The provisional connection pool query timeout is 30 seconds.

A dedicated readiness deadline and server-side query cancellation strategy remain future improvements.

## 11. Financial Observability

As financial modules are implemented, structured operational events should include appropriate identifiers such as:

- worldId
- institutionId
- transactionId
- paymentId
- correlationId
- eventType
- operationStatus
- durationMs

Financial observability should support monitoring of:

- Currency operations.
- Central bank ledger operations.
- Institution licensing.
- Settlement account operations.
- RTGS payment processing.
- Payment clearing.
- Mobile money integrations.
- Simulation events.

Financial identifiers must be logged according to access control and data protection policies.

## 12. Operational Logs and Audit Trails

Operational logs and financial audit trails serve different purposes.

| Operational logs | Financial audit trails |
|---|---|
| Application troubleshooting | Financial accountability |
| Performance monitoring | Regulatory traceability |
| Infrastructure failures | Historical financial operations |
| Request diagnostics | Actor and action accountability |
| Configurable retention | Defined retention and integrity requirements |

Application logs must never replace the central bank ledger, financial transaction records or persistent audit trails.

Financial audit trails will be implemented separately with appropriate integrity guarantees.

## 13. Future Metrics

The following metrics should be introduced progressively:

- HTTP request throughput.
- Request latency.
- Error rates.
- Database connection pool utilisation.
- Financial transaction throughput.
- Settlement processing duration.
- Pending RTGS payments.
- Failed financial operations.
- Active financial worlds.
- Background job processing duration.

## 14. Future Observability Architecture

Potential future technologies include:

| Technology | Responsibility |
|---|---|
| OpenTelemetry | Distributed tracing and instrumentation |
| Prometheus | Metrics collection |
| Grafana | Monitoring dashboards |
| Grafana Loki | Log aggregation |
| Sentry | Error tracking and reporting |

These technologies are candidates and have not been selected as mandatory dependencies.

## 15. Outstanding Work

- Verify logging configuration and redaction behaviour.
- Verify request ID propagation.
- Verify health endpoint responses.
- Review health endpoint rate limiting.
- Introduce dedicated readiness timeouts.
- Introduce secure diagnostic logging.
- Implement persistent financial and security audit trails.
- Implement metrics collection.
- Implement distributed tracing.
- Configure monitoring dashboards and alerts.
- Define log retention and access policies.

## 16. Engineering Principles

1. Every financial operation must be traceable through appropriate records and identifiers.
2. Never intentionally log confidential information.
3. Prefer structured logs over unstructured messages.
4. Separate operational logging from financial auditing.
5. Distinguish expected business rejections from system failures.
6. Monitor critical infrastructure dependencies.
7. Introduce observability alongside business functionality.
8. Observability must not compromise financial integrity or world isolation.
