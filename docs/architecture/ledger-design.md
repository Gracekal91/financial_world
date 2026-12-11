# Ledger design

## Accepted design
Double-entry accounting with immutable posted journals and synchronously maintained running balances. Journal lines are authoritative; balances are a rebuildable projection. Settlement accounts reference ledger accounts rather than maintaining independent balances.

Candidate tables: ledger_accounts, journal_entries, journal_lines. Each record belongs to a world and an accounting book. Currency, account classification and exact monetary representation must be defined before schema implementation.

## Example
Grace Bank sends 100,000 CDF to Rawbank. In the BCC book, debit Grace Bank's settlement liability and credit Rawbank's settlement liability by 100,000 CDF each. Starting balances of 5,000,000 and 3,000,000 become 4,900,000 and 3,100,000 CDF respectively. Commercial bank books are separate and will require their own postings.

## Atomic posting
Lock affected rows in deterministic order using SELECT FOR UPDATE; validate account status and available funds under lock; insert balanced journal and lines; update running balances and payment status; record outbox event if adopted; commit. Roll back on failure. Use idempotency keys and unique constraints to prevent duplicate postings. Handle deadlocks with bounded retries. Reverse posted entries rather than editing them.

## Open decisions
Money representation (integer minor units or exact decimal), chart of accounts, opening balances, issuance and reconciliation schedule. Never use JavaScript floating-point arithmetic for monetary calculations.
