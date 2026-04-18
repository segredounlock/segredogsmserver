# Memory: index.md
Updated: now

# Project Memory

## Core
DhruFusion phone unlock service. Bilingual PT-BR/EN. Space Grotesk headings, Inter body.
Primary blue #3B82F6, accent purple. Customer storefront + admin panel.
Edge functions proxy DhruFusion API (credentials server-side). Cloud balance depleted — pending top-up.
Feature-folder architecture: app → features → layout → shared → integrations. Cross-feature imports forbidden (ESLint no-restricted-paths). Use barrel index.ts.

## Memories
- [i18n system](mem://features/i18n) — LanguageContext with PT-BR/EN, localStorage persistence
- [DhruFusion API](mem://reference/dhrufusion-api) — PHP IMEI unlock API, needs URL + username + API key
- [App structure](mem://features/app-structure) — Landing, Services, Orders, Admin, Login, Signup pages with Layout
- [Architecture diagram](docs/architecture-diagram.mmd) — Mermaid das camadas (app/features/layout/shared/integrations) e regra cross-feature
- [Order flow diagram](docs/order-flow-diagram.mmd) — sequenceDiagram do pedido IMEI (usuário → edge → PHP → DhruFusion + cron polling)
- [DB schema diagram](docs/db-schema-diagram.mmd) — erDiagram do schema (profiles, orders, services, balances, logs, FKs lógicas vs físicas)
