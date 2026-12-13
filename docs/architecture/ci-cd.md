# Continuous Integration and Continuous Deployment

## 1. Overview

My Small Financial World uses GitHub Actions to automate code quality verification, testing, application compilation, Docker image builds and security scanning.

The CI/CD strategy aims to maintain application reliability, financial integrity, security and reproducible builds throughout the development lifecycle.

Continuous Integration is configured at the foundation level. Continuous Deployment will be introduced when deployment infrastructure is established.

## 2. Technology Stack

| Technology | Responsibility |
|---|---|
| GitHub Actions | CI/CD orchestration |
| Yarn Classic | Dependency management |
| Prettier | Code formatting |
| ESLint | Static code analysis |
| TypeScript | Type checking |
| Jest | Automated testing |
| Docker Buildx | Container image builds |
| Yarn Audit | Dependency vulnerability scanning |
| Trivy | Container vulnerability scanning |
| Dependabot | Automated dependency update proposals |

## 3. Configuration Files

```text
.github/
├── workflows/
│   └── ci.yml
└── dependabot.yml
```

The ci.yml file defines the Continuous Integration workflow.

The dependabot.yml file defines automated dependency update policies.

## 4. Workflow Triggers

The CI workflow executes on:

- Pushes to main.
- Pushes to develop.
- Pull requests targeting main.
- Pull requests targeting develop.
- Manual workflow execution.

The main and develop branches are provisional until the branching strategy is formally established.

Concurrent workflow executions for the same workflow and Git reference are cancelled when superseded by newer runs.

## 5. Pipeline Architecture

```text
Git Push / Pull Request
│
├── Code Quality
│   ├── Prettier
│   ├── ESLint
│   └── TypeScript
│       │
│       ▼
│   Unit Tests
│   ├── Jest
│   └── Coverage Reports
│       │
│       ▼
│   Application Build
│   ├── TypeScript Compilation
│   └── Entry Point Verification
│       │
│       ▼
│   Docker Image Build
│   ├── Image Compilation
│   ├── Entry Point Verification
│   └── Trivy Security Scan
│
└── Dependency Security
    └── Yarn Audit
```

Dependency security scanning executes independently of the primary sequential pipeline.

Integration and E2E testing will be added after their infrastructure and implementation are completed.

## 6. Code Quality

Code quality checks verify:

- Consistent source code formatting.
- ESLint compliance.
- TypeScript type correctness.

CI checks must not automatically modify source code.

The current ESLint policy permits zero warnings.

### Commands

```bash
yarn lint              # Check and fix linting issues
yarn lint:check        # Check linting without fixing
yarn format            # Format source code
yarn format:check      # Verify code formatting
yarn typecheck         # Check TypeScript errors
```

## 7. Automated Testing

Unit tests execute after successful code quality checks.

Jest runs in CI mode and generates coverage reports.

### Commands

```bash
yarn test                         # Run unit tests
yarn test:unit                    # Run unit tests explicitly
yarn test:watch                   # Run tests in watch mode
yarn test:cov                     # Generate coverage reports
yarn test:cov --ci --runInBand     # Run CI tests with coverage
yarn test:integration             # Run integration tests
yarn test:e2e                     # Run end-to-end tests
yarn test:all                     # Run all testing categories
```

Coverage reports are uploaded as GitHub Actions artifacts.

Coverage thresholds will be enforced progressively as domain functionality is implemented.

Integration and E2E tests are not yet enabled in CI.

## 8. Future Database Testing Infrastructure

Integration and E2E jobs will provision temporary PostgreSQL services.

| Property | Configuration |
|---|---|
| PostgreSQL version | 17 |
| Database | msfw_test |
| Host | 127.0.0.1 |
| Port | 5434 |
| Environment | test |
| Data | Synthetic test data |

The intended testing lifecycle includes:

1. Provision PostgreSQL.
2. Configure the testing environment.
3. Validate database identity.
4. Apply migrations.
5. Prepare fixtures.
6. Execute tests.
7. Release resources.

Production and development databases must never be used by automated CI tests.

## 9. Application Build

The application build job verifies successful NestJS compilation.

The current compiled application entry point is:

```text
dist/src/main.js
```

### Commands

```bash
yarn build                    # Compile NestJS application
test -f dist/src/main.js      # Verify compiled entry point
yarn start:prod               # Run compiled application
```

Compiled application files are uploaded as GitHub Actions artifacts.

The application build must succeed before the Docker image build begins.

## 10. Docker Image Build

Docker Buildx builds the application using the project Dockerfile.

CI image name:

```text
msfw-api:ci
```

The Docker build uses cached layers to reduce repeated dependency installation and compilation.

The expected container entry point is:

```text
/app/dist/src/main.js
```

### Commands

```bash
docker build -t msfw-api:ci .    # Build CI Docker image
docker images msfw-api           # List application images
yarn docker:build                # Build local API image
yarn docker:validate             # Validate Compose configuration
```

CI currently verifies image construction and entry point existence.

Automated container startup and readiness verification remain pending.

Images are not yet published to a container registry.

## 11. Dependency Security

Yarn Audit scans application dependencies for known vulnerabilities.

### Commands

```bash
yarn security:audit       # Scan all dependencies
yarn security:audit:prod  # Scan production dependencies
```

The current CI policy uses Yarn Audit's default exit-code behaviour.

Reported vulnerabilities may cause the security job to fail.

Security findings must be reviewed before dependency changes are introduced.

## 12. Container Security

Trivy scans the Docker image for known vulnerabilities in:

- Operating system packages.
- Application dependencies.
- Installed libraries.

The current scanning policy fails on high and critical vulnerabilities, including vulnerabilities without available fixes.

This policy is provisional and may require a documented exception process.

Security scanning does not guarantee that an application is free from vulnerabilities.

## 13. Automated Dependency Updates

Dependabot monitors the following dependency ecosystems:

| Ecosystem | Frequency | Open PR limit |
|---|---|---|
| npm / Yarn | Weekly | 5 |
| Docker | Weekly | 3 |
| GitHub Actions | Weekly | 3 |

Dependency updates are proposed through pull requests.

Updates must undergo code review, automated testing and security verification before merging.

Automatic merging is not currently configured.

## 14. Artifact Management

| Artifact | Retention |
|---|---|
| Unit test coverage | 14 days |
| Compiled application | 7 days |

Docker images are currently loaded into the CI runner for verification and security scanning.

They are not retained as published deployment artifacts.

Artifact retention policies may be revised according to operational requirements.

## 15. Workflow Security

GitHub Actions workflow permissions are restricted to read-only repository content access.

Additional security requirements include:

- Never commit credentials.
- Never expose secrets in workflow logs.
- Never use production credentials for testing.
- Review third-party GitHub Actions.
- Review automated dependency updates.
- Apply least-privilege permissions.
- Protect deployment environments.
- Separate testing and production infrastructure.

GitHub Actions currently use version tags.

Pinning third-party actions to reviewed immutable commit SHAs remains a future security improvement.

## 16. Branch Protection

The intended branch protection policy requires:

- Successful code quality checks.
- Successful automated tests.
- Successful application builds.
- Successful Docker builds.
- Successful security checks.
- Appropriate code review.
- Resolution of required review discussions.

Branch protection must be configured separately in GitHub repository settings.

A failing CI workflow does not currently guarantee that merging is prevented.

## 17. Continuous Deployment

Continuous Deployment is not yet configured.

The intended future deployment pipeline is:

```text
Approved Changes
       │
       ▼
Continuous Integration
       │
       ▼
Build Container Image
       │
       ▼
Security Verification
       │
       ▼
Publish Container Image
       │
       ▼
Deploy to Staging
       │
       ▼
Health and Integration Verification
       │
       ▼
Production Approval
       │
       ▼
Production Deployment
       │
       ▼
Post-Deployment Monitoring
```

Production deployment must include appropriate migration procedures, secrets management, backup policies and rollback strategies.

## 18. Financial System Requirements

As financial modules are implemented, CI must verify critical business invariants, including:

- Double-entry accounting consistency.
- Exact monetary calculations.
- Transaction atomicity.
- Transaction rollback.
- Concurrent balance protection.
- Transaction idempotency.
- Financial world isolation.
- Settlement integrity.
- Journal entry immutability.
- Authentication and authorisation.

Financial correctness must be treated as a mandatory release requirement.

## 19. Outstanding Work

- Execute and verify the complete GitHub Actions workflow.
- Verify GitHub Action versions and compatibility.
- Resolve existing linting and formatting issues.
- Verify existing unit tests.
- Enable integration and E2E testing.
- Enforce code coverage thresholds.
- Introduce automated database migration verification.
- Configure branch protection.
- Introduce secret scanning.
- Pin third-party GitHub Actions to immutable commit SHAs.
- Define vulnerability exception procedures.
- Configure a container registry.
- Introduce automated container startup verification.
- Configure staging and production environments.
- Implement Continuous Deployment.
- Define deployment rollback and recovery procedures.

## 20. Engineering Principles

1. Every code change should undergo automated verification.
2. CI must detect problems rather than silently modify source code.
3. Financial correctness takes priority over deployment speed.
4. Never expose production credentials to testing workflows.
5. Dependency updates must be reviewed.
6. Builds should be reproducible.
7. Security checks should be integrated into development.
8. Failed mandatory checks must prevent production releases.
9. Deployment procedures must support recovery.
10. Automation must not compromise financial integrity.
