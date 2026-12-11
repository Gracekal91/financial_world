# Multi-tenancy

## Accepted behaviour
Independent financial worlds with multiple invited users. Global institution templates produce independent operational instances. Realistic worlds use centrally managed BCC configuration; experimental worlds permit authorised changes. Neither shares balances with another world.

## Proposed persistence
Shared PostgreSQL schema with world_id on world-owned records, composite world-scoped foreign keys and Row-Level Security (RLS). Enforce membership and institution-level permissions in application services. Use a non-bypass RLS application role and transaction-scoped tenant context; test cross-world reads and writes. Global templates are separately scoped and read-only to ordinary users.

Candidate tables: financial_worlds, world_members, institution_templates, institution_template_versions, institutions. Pin template versions and define policy upgrade behaviour before implementing automatic updates.

A global shared economy is deferred. Role model and RLS implementation are not final.
