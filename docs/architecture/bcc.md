# BCC domain

The virtual Banque Centrale du Congo regulates institutions and provides central bank accounting and settlement. These are simulator capabilities, not official BCC API specifications.

| Module | Responsibility | Proposed resource paths |
|---|---|---|
| Currency | Supported currencies, issuance and circulation | /currencies, /currencies/:code/issue |
| Ledger | Accounts, journals, balances | /ledger/accounts, /ledger/journals |
| Licensing | Applications and authorisation | /licence-applications, /licences |
| Institutions | Regulatory registry and lifecycle | /institutions |
| Settlement | Institutional accounts and restrictions | /settlement-accounts |
| RTGS | Interbank payment processing and queue | /rtgs/payments, /rtgs/participants, /rtgs/queue |

Proposed base path: /api/v1/worlds/:worldId/bcc. This makes world scope explicit; final API conventions are pending.

## Onboarding scenario
Configure currency and ledger; register prospective bank; approve licence; open settlement account; fund through valid accounting operations; activate eligible RTGS participant.

## Payment scenario
RTGS receives instruction, checks eligibility through Settlement Accounts and posts via Ledger. On success, update payment status atomically and publish a settlement event after commit. Insufficient funds trigger configured rejection or queuing.

Future domains include monetary policy, supervision, ACH, national payment switch, foreign exchange and liquidity assistance. Actual BCC rules and infrastructure require research.
