# Security Architecture

## 1. Overview

My Small Financial World is a multi-tenant financial simulation platform. Although its financial operations use virtual money, its authentication, authorisation, data protection and isolation mechanisms must follow production-grade security principles.

Security is implemented through defence in depth, least privilege, explicit authorisation and secure defaults.

## 2. Security Infrastructure

| Component | Technology | Status |
|---|---|---|
| HTTP security headers | Helmet | Configured |
| Cross-origin protection | NestJS CORS | Configured |
| Rate limiting | NestJS Throttler | Configured |
| Password hashing | Argon2id | Service implemented |
| Token management | JWT / HS256 | Configured |
| Authentication | JwtAuthGuard | Implemented, integration pending |
| Authorisation | Permission-based RBAC | Infrastructure prepared |
| Multi-tenancy | World-scoped isolation | Design established |
| Data encryption | AES-256-GCM | Service implemented |
| Log redaction | Structured logging | Pending |

## 3. HTTP Security

Helmet provides standard HTTP security headers.

CORS uses an explicit list of permitted origins configured through environment variables.

CORS is not an authentication or authorisation mechanism.

## 4. Rate Limiting

The default rate limit is 100 requests per 60-second window, per client and endpoint.

Rate limiting currently uses in-memory storage and IP-based client identification.

Future improvements include:

- Distributed rate limiting using Redis.
- Authentication-specific rate limits.
- User and institution-specific limits.
- Trusted reverse proxy configuration.
- Financial operation limits.

## 5. Authentication

Authentication uses signed JWT access tokens.

Configuration:

- Signing algorithm: HS256.
- Default access token lifetime: 900 seconds.
- Explicit issuer and audience validation.
- Independent secrets for each environment.

The JwtAuthGuard verifies incoming access tokens and attaches the authenticated identity to the request.

The CurrentUser decorator provides access to that identity within controllers.

JWT payloads must not contain confidential information.

User registration, login, refresh tokens, account suspension checks and token revocation remain pending.

## 6. Password Security

Passwords are hashed using Argon2id.

Current parameters:

- Memory cost: 65,536 KiB.
- Time cost: 3.
- Parallelism: 1.
- Automatically generated random salt.

Passwords must never be stored in plaintext or reversibly encrypted.

Hashing parameters must be benchmarked before production deployment.

## 7. Authorisation

The platform uses permission-based authorisation with world-scoped role-based access control.

The proposed world roles are:

- Owner
- Administrator
- Operator
- Observer

Permissions are associated with operations rather than job titles.

The PermissionsGuard delegates permission verification to the AuthorizationService contract.

All required permissions must be satisfied before an operation is authorised.

Actual role mappings, membership verification and institution-level permissions will be implemented during domain development.

## 8. Financial World Isolation

Each financial world maintains independent operational and financial state.

Isolation must be enforced through:

- Authenticated user identity.
- World membership verification.
- Permission checks.
- Explicit WorldContext propagation.
- World-scoped repository queries.
- Composite foreign keys.
- World-scoped database constraints.
- PostgreSQL Row-Level Security.

Every world-specific operation must be scoped to an authorised financial world.

Global templates and reference data may be shared, but operational financial records must remain isolated.

Database-level isolation is pending domain schema implementation.

## 9. Sensitive Data Protection

Reversible encryption uses AES-256-GCM.

The EncryptionService uses:

- A 256-bit encryption key.
- A randomly generated 96-bit initialization vector.
- A 128-bit authentication tag.
- A versioned ciphertext format.

Encryption keys must remain independent of JWT signing secrets.

Production key rotation, key management and record-specific authenticated context remain pending.

## 10. Environment Variables

| Variable | Purpose |
|---|---|
| CORS_ORIGINS | Permitted frontend origins |
| THROTTLE_TTL | Rate-limiting window in milliseconds |
| THROTTLE_LIMIT | Maximum requests per window |
| JWT_SECRET | JWT signing secret |
| JWT_ACCESS_TTL | Access token lifetime in seconds |
| JWT_ISSUER | Token issuer |
| JWT_AUDIENCE | Intended token audience |
| ENCRYPTION_KEY | AES-256-GCM encryption key |

Development, testing and production must use independent secrets.

Real secrets must never be committed to source control.

Production secrets must be supplied through secure environment injection or a dedicated secret manager.

## 11. Financial Security Requirements

Financial domain implementations must enforce:

- Atomic financial transactions.
- Double-entry accounting invariants.
- Idempotent financial operations.
- Immutable journal entries.
- Auditable reversal operations.
- Concurrent balance protection.
- World-scoped financial records.
- Institution-level access control.
- Exact monetary arithmetic.

These requirements will be enforced during financial domain development.

## 12. Logging and Data Exposure

The following information must never appear in application logs:

- Passwords and password hashes.
- Access and refresh tokens.
- JWT signing secrets.
- Encryption keys.
- Database credentials.
- Third-party API credentials.

Sensitive fields must be excluded from API responses through explicit response DTOs.

Unexpected internal errors must not expose stack traces or implementation details to API consumers.

Automated log redaction remains pending.

## 13. Security Testing

Security tests must eventually cover:

- Missing, invalid and expired tokens.
- Invalid token signatures, issuers and audiences.
- Insufficient permissions.
- Cross-world access attempts.
- Rate-limit enforcement.
- Password hashing and verification.
- Encryption and tampering detection.
- Sensitive data exposure.
- Concurrent financial operations.
- Duplicate financial requests.

## 14. Outstanding Production Requirements

- Complete authentication lifecycle.
- Refresh token rotation and revocation.
- Multi-factor authentication.
- World and institution-level authorisation.
- PostgreSQL RLS enforcement.
- Distributed rate limiting.
- Automated log redaction.
- Production secret management and key rotation.
- HTTPS enforcement.
- Security audit trails.
- Dependency vulnerability scanning.
- Security testing and penetration testing.

## 15. Security Principles

1. Never trust client-provided data.
2. Deny access by default.
3. Apply the principle of least privilege.
4. Verify authorisation on every protected operation.
5. Never rely exclusively on frontend security.
6. Protect sensitive information throughout its lifecycle.
7. Enforce financial integrity at application and database levels.
8. Maintain strict isolation between financial worlds.
9. Treat simulated financial operations with real security discipline.
