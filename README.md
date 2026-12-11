# TillTally

[![CI](https://github.com/hannnnnnnny/till-tally/actions/workflows/ci.yml/badge.svg)](https://github.com/hannnnnnnny/till-tally/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
[![Licence: MIT](https://img.shields.io/badge/Licence-MIT-green.svg)](LICENSE)

Retail analytics without enterprise BI complexity. TillTally turns familiar CSV exports into revenue, margin, product, inventory and channel insights for small retailers, charity shops and independent e-commerce sellers.

[Open the synthetic weekly exceptions demo](https://hannnnnnnny.github.io/till-tally/#/exceptions) · [Watch the 31-second walkthrough](https://hannnnnnnny.github.io/till-tally/verification/weekly-exceptions.mp4)

Start with the red stock alert to see whether the sample shop has enough stock to last until its next delivery. The demo includes the next week's CSV to try as a guest.

[Check for double-counted Trade Me sales before combining exports](#counting-shopify-and-trade-me-sales-once).

It is built around five practical questions:

1. How much did we sell?
2. How much gross profit did we make?
3. Which products performed best?
4. Which products need inventory action?
5. Which sales channels are working best?

## Product Preview

![TillTally analytics dashboard](docs/screenshots/dashboard-desktop.png)

<table>
  <tr>
    <td width="67%">
      <img src="docs/screenshots/landing-desktop.png" alt="TillTally landing page" />
      <br /><strong>Product landing page</strong>
    </td>
    <td width="33%">
      <img src="docs/screenshots/dashboard-mobile.png" alt="TillTally mobile dashboard" />
      <br /><strong>Mobile dashboard</strong>
    </td>
  </tr>
</table>

## Why TillTally?

Small retailers often have useful sales and inventory data but lack the time, specialist skills or budget required for a traditional business-intelligence platform. TillTally provides a focused workflow from raw exports to operational decisions:

- **Import familiar files** instead of building integrations first.
- **Validate before committing** with previews, header aliases and row-level corrections.
- **Translate transactions into decisions** through KPIs, rankings and risk labels.
- **Keep each business isolated** through workspace-scoped access control.
- **Make analytics explainable** with deterministic calculations and explicit report outputs.

## Core Capabilities

| Area | What TillTally provides |
| --- | --- |
| Dashboard | Revenue, gross profit, margin, orders, AOV, units and inventory-risk KPIs |
| Sales analysis | Time-series trends and channel-performance breakdowns |
| Product performance | Product rankings, contribution measures and actionable status labels |
| Inventory risk | Low-stock, stockout, slow-mover, dead-stock and overstock detection |
| CSV imports | Preview, column mapping, aliases, row validation, inline row correction and import history |
| Reporting | Weekly summaries with top products, warnings and suggested actions |
| Analytics planner | Natural-language questions converted into validated analytics plans |
| Saved analysis | Persisted reports and auditable analytics activity |
| Workspaces | Authentication and per-business data isolation |
| Responsive UI | Desktop and mobile workflows with accessibility checks |

## Analytics Planner

TillTally includes a deterministic, model-free analytics planner that works locally by default. Natural-language requests are converted into a constrained analytics plan, schema-validated, executed against business-scoped data and recorded for auditability.

An optional private Ollama model can improve phrasing, but it is not required for normal operation. Provider output cannot execute directly: it must pass the same validation contract before becoming an analytics plan.

```mermaid
flowchart LR
    A[User question] --> B[Local or Ollama planner]
    B --> C[Schema validation]
    C --> D[Business-scoped executor]
    D --> E[Chart and result]
    D --> F[Saved report]
    C --> G[Audit and evaluation]
```

## Architecture

TillTally is an npm-workspaces monorepo with separate frontend, API and shared analytics-contract packages.

```mermaid
flowchart LR
    Browser[React + Vite] --> Nginx[Nginx]
    Nginx --> API[Express API]
    API --> Auth[JWT + bcrypt]
    API --> Imports[CSV import pipeline]
    API --> Analytics[Analytics services]
    API --> Prisma[Prisma ORM]
    Prisma --> Postgres[(PostgreSQL)]
    Imports --> Sample[Sample CSV data]
```

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Recharts |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL 16, Prisma ORM |
| Authentication | JWT, bcrypt, httpOnly refresh cookies |
| Data import | Multer, csv-parse, Papa Parse |
| Analytics | Deterministic planner, shared contracts, optional Ollama provider |
| Testing | Node test runner, Supertest, Playwright, axe-core |
| Delivery | GitHub Actions, Docker Compose, Nginx |

## Demo Workspace

Seed the included sample data to create a portfolio-ready local workspace:

```text
Email: demo@tilltally.local
Password: DemoPass123!
Workspace: Auckland Demo Retail
```

These credentials are for the locally seeded demonstration environment only.

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm 10 or later
- Docker Desktop or Docker Engine with Docker Compose

### Install

```bash
git clone https://github.com/hannnnnnnny/till-tally.git
cd till-tally
npm install
```

Copy the local environment templates:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Generate separate JWT secrets and add them to `server/.env`:

```bash
openssl rand -hex 32
```

> [!IMPORTANT]
> Environment files and generated secrets must not be committed. Development defaults in Docker Compose are not suitable for production.

### Start PostgreSQL

```bash
docker compose up -d db
docker compose ps
```

### Apply Migrations and Seed the Demo Data

```bash
npm run db:migrate
npm run db:seed
```

The seed creates the demo user and workspace with a deterministic 12-week dataset generated relative to the seeding day: about 160 orders across five channels, weekly inventory snapshots, and products tuned so every inventory-risk category (low stock, stockout risk, slow mover, dead stock, overstock) appears. It also generates the weekly report for the last complete week. The files in `sample-data/` are example CSVs for trying the import workflow.

Production seeding is blocked unless `ALLOW_PRODUCTION_SEED=true` is deliberately enabled for a one-off reset.

### Run in Development

Run the API and client in separate terminals:

```bash
npm run dev:server
npm run dev:client
```

| Service | URL |
| --- | --- |
| Client | <http://localhost:5173> |
| API health check | <http://localhost:4000/api/health> |

### Run the Full Stack with Docker

The API container does not run migrations on start, so apply migrations and seed first (steps above) when using a fresh database volume.

```bash
docker compose up -d --build
```

| Service | URL |
| --- | --- |
| Client | <http://localhost:8080> |
| API health check | <http://localhost:4000/api/health> |
| PostgreSQL | `localhost:5432` |

Host ports are configurable with `POSTGRES_PORT`, `SERVER_PORT` and `CLIENT_PORT`, and container names follow the Compose project, so a second checkout can run alongside the first:

```bash
POSTGRES_PORT=55432 SERVER_PORT=4100 CLIENT_PORT=8081 docker compose -p tilltally-review up -d --build
```

To stop the stack while retaining database data:

```bash
docker compose down
```

To remove the local database volume as well:

```bash
docker compose down -v
```

## Optional Ollama Configuration

The local planner requires no model service. To use an optional Ollama provider, run Ollama separately and configure these server-only values:

```env
ANALYTICS_PLANNER_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3:4b
```

Model configuration stays on the server and is never exposed to the React client.

## Development Workflow

| Command | Purpose |
| --- | --- |
| `npm run dev:client` | Start the Vite development server |
| `npm run dev:server` | Start the Express API with hot reload |
| `npm run build` | Build shared contracts, client and server |
| `npm run db:migrate` | Apply Prisma migrations to the database in `server/.env` |
| `npm run db:seed` | Seed the demonstration workspace |
| `npm run prisma:generate` | Regenerate the Prisma client after pulling schema changes (`npm install` does this on a fresh clone) |
| `npm run typecheck` | Type-check all workspaces and E2E tests |
| `npm run lint` | Run ESLint |
| `npm run format:check` | Verify Prettier formatting |
| `npm test --workspaces --if-present` | Run workspace test suites |
| `npm run test:integration -w server` | Run API integration tests against a disposable PostgreSQL database (`INTEGRATION_DATABASE_URL`; wipes all tables) |
| `npm run test:e2e` | Run Playwright browser tests against a mocked API (UI states, 375px layout, axe) |
| `npm run test:e2e:fullstack` | Run the demo journey against the real API and PostgreSQL (`E2E_DATABASE_URL`; migrates and re-seeds it) |
| `npm run test:analytics-evals -w server` | Run analytics-planner evaluations |

The CI workflow runs formatting, Prisma validation, linting, type-checking, analytics evaluations, unit tests, PostgreSQL-backed integration tests (imports, KPIs and workspace isolation), mocked and full-stack Playwright tests and production builds on pushes and pull requests to `main`.

## Monorepo Structure

```text
till-tally/
├── client/                 # React, Vite and Tailwind frontend
├── server/                 # Express API, Prisma and domain services
├── packages/
│   └── analytics-contracts # Shared planner and result contracts
├── sample-data/            # Demonstration CSV exports
├── docs/                   # API, database, deployment and evaluation docs
├── scripts/                # Demo and development utilities
├── .github/workflows/      # Continuous integration
└── docker-compose.yml      # Local full-stack environment
```

## Security and Privacy

- Passwords are hashed with bcrypt before storage.
- Refresh tokens use httpOnly cookies; access tokens are short-lived.
- Every business-scoped request verifies workspace membership.
- Rate limiting and content-security headers protect API and browser surfaces.
- CSV uploads enforce type and size limits, generated filenames and stripped paths.
- Import templates avoid customer PII such as names, emails, addresses and payment details.
- Analytics plans are validated before execution and recorded for auditability.

## Counting Shopify and Trade Me sales once

If Trade Runner sends your Trade Me sales to Shopify, a single purchase can appear in both places. For a weekly tally, use one source when you have verified that it covers all the sales you want to count. If you need both sources, check the original orders before adding their amounts together. The weekly demo expects you to do this check yourself.

Trade Runner creates a Shopify order for the Trade Me sale. On that Shopify order, the `trademe` tag identifies the channel and Notes contains the Trade Me order number. Use that number to look up the exact marketplace order. [Identify the source marketplace on a Shopify order](https://traderunnersupport.omnivore.com.au/identify-the-source-marketplace-on-a-shopify-order)

### Worked example with invented purchases

In one sample week, two shoppers each buy one blue mug for NZ$24. Both purchases are paid in full, with no refunds or delivery charges.

| Where you see it | What you can verify | Units | Sale amount |
| --- | --- | ---: | ---: |
| Trade Me order TM-410 | Marketplace receipt for one blue mug | 1 | NZ$24 |
| Shopify order S-71 | Tagged `trademe`. Notes identifies TM-410 | 1 | NZ$24 |
| Shopify order S-72 | A separate online-store checkout with its own payment receipt | 1 | NZ$24 |

Adding all three records gives **3 units and NZ$72**. Open TM-410 and S-71, read the exact Trade Me order number in Notes, and confirm the item, quantity and amount against the marketplace receipt. Count that purchase once. Keep S-72 because its receipt confirms a separate purchase. The verified week has **2 purchases, 2 units and NZ$48**.

A product identifier cannot establish which purchase took place. By default the Trade Runner SKU is the Shopify Product ID, and the retailer reference is the Shopify Variant ID. Shopify’s optional merchant SKU is a separate field. Many purchases can share all three identifiers. If the order reference is missing, ambiguous or conflicts with the receipt, hold the questionable records out of the combined tally until verified. A similar time, SKU or amount is insufficient. [Data used from Shopify in Trade Runner](https://traderunnersupport.omnivore.com.au/data-used-from-shopify-in-traderunner)

## Documentation

| Document | Contents |
| --- | --- |
| [Product](PRODUCT.md) | Users, purpose, design principles and accessibility goals |
| [API](docs/API.md) | Endpoints, request/response shapes, errors and authentication |
| [Database](docs/DATABASE.md) | Schema, ERD, Prisma models, indexes and isolation rules |
| [Analytics evaluations](docs/ANALYTICS_EVALUATIONS.md) | Planner evaluation cases and quality checks |
| [Deployment](docs/DEPLOYMENT.md) | Ubuntu, Docker Compose, Nginx, HTTPS, backups and releases |

## Product Scope

TillTally is an analytics and decision-support tool, not a point-of-sale system or accounting platform. CSV imports cover orders (optionally with line items) and products; stock levels come from the products file's `current_stock` column. Inventory snapshot files can be previewed in the importer but not imported. Imported figures depend on the completeness and accuracy of the source CSV files. Inventory warnings and suggested actions should be reviewed by the business operator before use.

## Roadmap

Development work is tracked on the [TillTally project board](https://github.com/users/hannnnnnnny/projects/2), covering foundation, authentication, workspaces, importing, analytics, frontend, reporting and deployment.

## Licence

TillTally is licensed under the [MIT Licence](LICENSE).

---

Designed and developed by [Harry Han](https://github.com/hannnnnnnny).
