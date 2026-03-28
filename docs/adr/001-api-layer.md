# ADR 001 — API Layer Strategy

## Status

Accepted

## Date

2026-03-28

## Context

The booking platform needs an API layer to serve the frontend and handle business logic, background jobs, and integrations. The two main options considered were:

1. **Next.js Route Handlers** — API routes colocated with the Next.js frontend
2. **NestJS standalone service** — a separate backend application

## Decision

Use **Next.js Route Handlers** for MVP with a strict service-layer abstraction.

All business logic lives in service classes (`lib/services/*.ts`) that are framework-agnostic. Route handlers are thin wrappers that handle HTTP concerns (parsing, validation, response formatting) and delegate to services.

## Rationale

- Single deployment unit reduces operational complexity for a small team
- No WebSocket or real-time requirements in MVP
- Background jobs will run via a lightweight BullMQ worker alongside the Next.js process
- Service-layer pattern keeps the door open for extraction to NestJS if needed later
- Faster time to first feature

## Consequences

- Background job patterns need extra care (separate worker entry point, not inside route handlers)
- If the API grows complex enough to need decorators, dependency injection, or WebSockets, we extract to NestJS
- The `lib/services/` directory is the migration boundary — services move unchanged, only the transport layer changes

## Extraction Trigger

Consider extracting to a standalone API if any of the following occur:

- Need for WebSocket or SSE-based real-time features
- API and frontend need independent scaling
- Team grows large enough to warrant separate deploy pipelines
- Middleware/guard complexity exceeds what Next.js middleware supports cleanly
