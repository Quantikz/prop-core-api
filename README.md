# PropCore API

**B-Book Broker as a Service** — In-house simulated execution backend for Prop Trading Firms.

This project allows you to run your own **B-Book (simulated) trading infrastructure** and offer it as an API service to other prop firms.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [MT5 EA Setup](#mt5-ea-setup)
- [Authentication](#authentication)
- [Multi-Tenancy](#multi-tenancy)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Next Steps](#next-steps)

---

## Overview

PropCore is a backend system that allows prop trading firms to run **simulated B-Book execution** without needing real liquidity providers.

**Key Benefits:**
- Full control over execution and risk rules
- Easy to enforce prop firm challenge rules
- Can be offered as a SaaS/API to other prop firms
- Clean separation between price data and execution

---

## Architecture

```
MT5 (VPS) 
   ↓ Custom EA (sends ticks)
Your Backend (PropCore API)
   ├── Price Service (receives ticks)
   ├── WebSocket Service (broadcasts prices)
   ├── Simulated Execution Engine (B-Book)
   ├── Risk Engine
   └── Account Management

Clients (Web/Mobile Apps)
   ← WebSocket (real-time updates)
   → REST API (place orders, manage accounts)
```

---

## Features (Current MVP)

- Multi-tenant support (each prop firm is isolated)
- Create challenge and funded accounts
- Market order execution (simulated)
- Real-time price updates via WebSocket
- Admin endpoint to create new tenants
- Price receiving endpoint for MT5 EA
- Swagger API documentation

---

## Tech Stack

- **Backend**: Node.js + TypeScript + Fastify
- **Database**: PostgreSQL + Prisma ORM
- **Real-time**: Socket.io
- **Documentation**: Swagger UI

---

## Quick Start

```bash
cd prop-core-api
npm install

cp .env.example .env
# Edit .env with your PostgreSQL connection

npx prisma migrate dev
npm run dev
```

Server runs on `http://localhost:3000`

Swagger docs available at: `http://localhost:3000/docs`

---

## API Documentation

### Authentication

All protected endpoints require this header:

```
X-API-Key: your-tenant-api-key
```

### Core Endpoints

#### 1. Create Account

**POST** `/v1/accounts`

```json
{
  "tenantId": "uuid-of-tenant",
  "type": "challenge",
  "initialBalance": 10000,
  "leverage": 100
}
```

#### 2. Get Account

**GET** `/v1/accounts/{accountId}`

Returns account details + current equity + positions.

#### 3. Place Market Order

**POST** `/v1/accounts/{accountId}/orders`

```json
{
  "symbol": "XAUUSD",
  "side": "buy",
  "volume": 0.10
}
```

#### 4. Get Positions

**GET** `/v1/accounts/{accountId}/positions`

#### 5. Receive Price Ticks (from MT5 EA)

**POST** `/v1/price/tick`

```json
{
  "symbol": "XAUUSD",
  "bid": 2650.45,
  "ask": 2650.55,
  "time": 1712345678
}
```

#### 6. Create New Tenant (Admin)

**POST** `/v1/admin/tenants`

```json
{
  "name": "My Prop Firm Name"
}
```

Returns the new tenant with `apiKey`.

---

## MT5 EA Setup

A ready-to-use EA is included: `MT5_Tick_Streamer_EA.mq5`

### How to Use

1. Copy the EA into your MT5 `MQL5/Experts` folder.
2. Compile it.
3. Attach it to any chart.
4. Configure these inputs:
   - `BackendURL`: `http://your-domain.com/v1/price/tick`
   - `UpdateIntervalMs`: `500` (recommended)
   - `SendOnPriceChange`: `true`

The EA will send real ticks from MT5 to your backend, which then broadcasts them via WebSocket.

---

## Authentication

- Every tenant gets a unique `apiKey`
- The key must be sent in the `X-API-Key` header
- All data is strictly filtered by `tenantId`

---

## Multi-Tenancy

Each prop firm (tenant) has completely isolated data:
- Separate accounts
- Separate positions and orders
- Separate risk rules

This allows you to safely host multiple prop firms on the same backend.

---

## Testing

### 1. Create a Tenant

```bash
curl -X POST http://localhost:3000/v1/admin/tenants \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Prop Firm"}'
```

Copy the `apiKey` and `id` from the response.

### 2. Create an Account

```bash
curl -X POST http://localhost:3000/v1/accounts \
  -H "Content-Type: application/json" \
  -H "X-API-Key: YOUR_API_KEY" \
  -d '{
    "tenantId": "TENANT_ID",
    "type": "challenge",
    "initialBalance": 10000,
    "leverage": 100
  }'
```

### 3. Place an Order

```bash
curl -X POST http://localhost:3000/v1/accounts/ACCOUNT_ID/orders \
  -H "Content-Type: application/json" \
  -H "X-API-Key: YOUR_API_KEY" \
  -d '{
    "symbol": "XAUUSD",
    "side": "buy",
    "volume": 0.10
  }'
```

---

## Project Structure

```
prop-core-api/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app.ts
│   ├── middleware/
│   └── modules/
├── MT5_Tick_Streamer_EA.mq5
├── README.md
└── package.json
```

---

## Next Steps / Roadmap

- [ ] Enforce risk rules before allowing orders
- [ ] Improve position netting logic
- [ ] Add daily drawdown tracking
- [ ] Docker + Kubernetes deployment
- [ ] Usage-based billing system
- [ ] Advanced WebSocket events

---

## License

MIT

---

**Built for Prop Trading Firms that want full control over their B-Book infrastructure.**