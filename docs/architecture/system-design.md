# System design

## Accepted direction
NestJS, TypeScript, Node.js, PostgreSQL, Drizzle ORM and Yarn. A modular monolith with explicit domain boundaries and synchronous financial operations. Asynchronous events support monitoring and visualisation.

```mermaid
flowchart TD
 API[REST API] --> W[Financial World]
 API --> B[BCC modules]
 B --> R[RTGS]
 R --> S[Settlement Accounts]
 R --> L[Ledger]
 S --> L
 L --> DB[(PostgreSQL)]
 W --> DB
 L -.-> O[Transactional outbox - proposed]
```

Modules own their data and expose services; callers must not bypass financial rules through direct writes to another module's tables. A settlement must share one database transaction across payment status, journal and balances. Proposed outbox records events in that transaction and publishes after commit; consumers must tolerate duplicate delivery.

## Open decisions
Internal DDD layering, outbox implementation, Redis, Socket.IO, frontend stack, deployment and simulation clock. No microservice extraction until justified by operational needs.
