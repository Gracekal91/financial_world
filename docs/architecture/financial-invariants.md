# Financial invariants

Design requirements; enforcement and tests are pending.

- Posted journals must balance within each accounting book and currency (FX requires explicit accounting legs).
- Posted journal lines are immutable; corrections use reversals.
- Running balances must reconcile to journal lines.
- Financial postings and associated settlement status changes must be atomic.
- No cross-world financial operations or unauthorised access.
- Monetary arithmetic must be exact; no floating-point money calculations.
- Duplicate payment requests must not create duplicate settlements.
- Funds cannot be spent beyond permitted available liquidity; overdrafts require explicit policy.
- Initial funding must have traceable accounting sources; no arbitrary balance edits.
- BCC cannot issue foreign sovereign currency such as USD.
- Only eligible, authorised institutions may participate in settlement.
