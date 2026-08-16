# Storefront

Storefront is an event-driven, CQRS-style application. [specs.md](specs.md) is the executable source of truth for the domain.

Screenshots below show the app implementing the UI spec exactly as [designed](https://stormpilot.codelev.com/explore). The Account screen crams registration, authentication, and password recovery into one page — a signal for the Business expert to review and split it into 3 screens instead.

This is the power of Event Storming: it lets non-technical and technical stakeholders **collaborate on the explicit decisions** that shape the software product.

![Account](screenshots/account.png)

![Profile](screenshots/profile.png)

![Address Directory](screenshots/address-directory.png)

The instructions below follow the [agents.md](https://agents.md/) convention for AI coding agent context.

## Setup commands

- Install: `pnpm install`
- Dev server: `pnpm dev`
- Build: `pnpm build`
- Start (built): `pnpm start`

## Testing instructions

- Test runner: `pnpm test` (Vitest).
- Run one file: `pnpm test <path>`
- Every Gherkin scenario in specs.md maps 1:1 to a test in `test/behavior/*.spec.ts`. A command is not done until its scenario has a passing test.
- `pnpm test` must pass before a task is done.

## Code style

- TypeScript strict mode.
- ESLint + Prettier, no manual formatting.
- Single quotes, no semicolons, 2-space indent.
- Commands: `PascalCase` classes named after the command (`RegisterCustomer`).
- Events: `PascalCase` classes named after the past participle (`CustomerRegistered`).
- One file per command handler under `src/commands/`, one per event under `src/events/`.

## Spec-to-code sync

- specs.md is authoritative. Adding or changing a command/event requires editing all four sections of specs.md (UI, API, Data Model, Behavior) in the same commit.
- If specs.md is ambiguous or incomplete, stop and ask — do not invent behavior.

## Security

- Never log, echo, or persist raw passwords. Hash before storage (bcrypt).
- `Recovery.Hash` is a single-use, expiring bearer token — never log it.
- SSE streams are scoped per authenticated session; never emit one customer's event on another customer's connection.

## Implementation concerns

- Cookie mechanism, no token appears in RPC results
- Address identity — the natural-key resolution, cross-referenced to the actual code
- `Customer.passwordHash` — the wire value is treated as plaintext
- No CSRF protection beyond SameSite=Lax
- No rate limiting on auth/recovery
- In-memory single-process state
- Hardcoded recovery TTL
- `Customer.passwordHash` declared in the schema, never emitted on the wire
- `Recovery.expiresAt` not in specs.md's Data Model or API, added internally
- Address Directory uses `prompt()`/`confirm()` dialogs, not a labeled form
- `Mail.doubleOptInRegistration`, `Customer.pendingConfirmation`, `Recovery.email`, `Mail.hash`, `Customer.hash`, `Customer.isDefaultBillingAddress` in Behavior scenarios don't match any schema field; implemented by intent
- `addAddress`/`updateAddress`/`showAddress` have no Gherkin scenario; guard logic is implementation-defined
