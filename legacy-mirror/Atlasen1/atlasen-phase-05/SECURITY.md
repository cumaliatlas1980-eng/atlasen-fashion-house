# Security policy

## Supported deployment

Only explicitly tagged releases will be considered candidates for deployment. The current engineering workspace is not production-ready; see `docs/PHASE_STATUS.md`.

## Reporting a vulnerability

Do not open a public issue containing exploit details, personal data, secrets or payment information. Send a private report to the project owner. A dedicated security email and coordinated-disclosure timeline must be configured before public launch.

## Secret handling

- Never commit `.env`, production credentials, merchant keys, signing secrets, private keys or customer exports.
- Rotate any secret that has been pasted into a ticket, chat, log or repository.
- Keep test credentials separate from production credentials.
- Use the secret manager of the hosting platform or a dedicated secrets manager in production.

## Response expectations

Triage the issue, preserve relevant evidence, contain active exposure, rotate affected credentials, patch and regression-test, and assess legal/customer notification obligations. Record root cause and corrective actions in the incident log.
