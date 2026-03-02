# Financial Tracker

A personal finance web app that connects to your bank accounts via Plaid to track net worth and spending. Runs locally — your data never leaves your machine.

## Features

- **Dashboard** — net worth, month-over-month change, spending by category, recent transactions
- **Accounts** — link bank accounts via Plaid, view balances per account
- **Transactions** — full history with search, filter by account/category/date range
- **Net Worth** — line chart over time, assets vs. liabilities breakdown
- **Auto sync** — balances and transactions refresh daily at 8 AM

## Setup

### 1. Clone the repo

```bash
git clone https://github.com/skim0514/financial-tracker
cd financial-tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Plaid credentials

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in your Plaid credentials:

```
PLAID_CLIENT_ID=your_client_id
PLAID_SECRET=your_secret
PLAID_ENV=development
```

Get your credentials from the [Plaid Dashboard](https://dashboard.plaid.com) under Team Settings → Keys.

### 4. Set up the database

```bash
npx prisma migrate dev
```

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Linking a bank account

1. Go to the **Accounts** page
2. Click **Connect Account**
3. Search for your bank and log in with your bank credentials

In sandbox mode (`PLAID_ENV=sandbox`), use test credentials: `user_good` / `pass_good`.

## Tech stack

- [Next.js](https://nextjs.org) — full-stack framework
- [Prisma](https://prisma.io) + SQLite — local database
- [Plaid](https://plaid.com) — bank account linking
- [Recharts](https://recharts.org) — charts
- [shadcn/ui](https://ui.shadcn.com) — UI components
- [Tailwind CSS](https://tailwindcss.com) — styling
