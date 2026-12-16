# ATLASEN transactional outbox contract

**State:** schema + worker runtime foundation added; no commerce topic handler is active yet.

## Purpose

Order creation, payment state changes, shipment updates and consent-dependent communications may require external side effects. Publishing an event after committing a database transaction can lose the event if the process crashes between the commit and publish. Publishing before commit can notify an external system about data that later rolls back.

ATLASEN therefore records an `OutboxEvent` in the same PostgreSQL transaction as the business state change. The worker reads committed events independently.

## Producer rule

Call `appendOutboxEvent(transaction, input)` with the same `AtlasenTransactionClient` used for the business mutation. Never enqueue an event in a separate transaction when the event represents a side effect of a business mutation.

Payloads must be minimal and contain stable identifiers, not unnecessary personal data, payment credentials, raw card data, secrets or unrestricted customer records. The handler should reload authorized business state by ID before acting.

## Worker semantics

- PostgreSQL row claiming uses `FOR UPDATE SKIP LOCKED`.
- Claims are leased to a worker ID; an expired lease may be reclaimed after process failure.
- The attempt counter is incremented during claim.
- A handler success is acknowledged only when the current worker still owns the lease.
- Handler failures are rescheduled using capped exponential backoff plus jitter.
- Exhausted events become `DEAD` and require alerting/manual review/replay policy. If the worker crashes after consuming its final allowed attempt, the expired lease is dead-lettered on the next claim cycle.
- Unknown topics are failures; they are not silently acknowledged. The runtime refuses to consume the queue if no handlers are registered, protecting pending events while this phase has no active side-effect integrations.
- Arbitrary exception messages are not persisted because SDK/database messages can contain personal data or secrets; only a safe error class/code is stored.
- Delivery is **at least once**, not exactly once. Every handler must be idempotent and protect its own external side effect with a stable idempotency key where supported.
- External calls must occur outside the short row-claim transaction.

## Current limitations

The schema, producer helper, worker poll/claim/retry/lease/dead-letter runtime and retry policy are present in source. This phase intentionally registers no business handlers, and the runtime refuses to start consuming until at least one handler is registered. Therefore email, SMS, payment reconciliation, carrier events, abandoned cart and analytics jobs are not active. The runtime still requires package installation, PostgreSQL migration, registered idempotent handlers, worker deployment and monitoring tests.

## Operational controls still required

- Alert on `DEAD` event growth and oldest pending-event age.
- Track attempts, handler latency, success/failure rate and queue lag.
- Define per-topic max attempts, lease duration and replay procedures.
- Review payload schema/version compatibility.
- Add integration tests for crash-before-ack, duplicate delivery, lease expiry, concurrency, retry exhaustion and database failover.
