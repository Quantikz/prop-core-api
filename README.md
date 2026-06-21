# PropCore API - B-Book Broker as a Service

Complete in-house B-Book execution + Risk Management API for Prop Trading Firms.

## Quick Start

```bash
cd prop-core-api
npm install

cp .env.example .env
# Edit .env

npx prisma migrate dev
npm run dev
```

## Features
- Multi-tenant B-Book execution
- Market order simulation
- Price data endpoint for MT5 EA
- WebSocket broadcasting
- Admin tenant creation
- Swagger docs at /docs

See full README for testing instructions.