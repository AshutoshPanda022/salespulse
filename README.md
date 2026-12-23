# SalesPulse

A retail sales dashboard for an Indian e-commerce store. It shows revenue, orders, average order value and the cancel/return rate, a monthly revenue chart, revenue by category and the top cities. An orders page lets you search, filter, sort and page through orders, and add, edit or delete them through a validated form.

**Live demo:** https://ashutoshpanda022.github.io/salespulse/

## Features

- **Next.js App Router** with two routes (`/` dashboard, `/orders`), exported as a static site
- **KPI cards** and **Recharts** charts (line and bar) that update with a date range filter
- **Orders table**: search, status filter, sortable columns (with `aria-sort`), pagination
- **Create / edit / delete** orders in a modal form built with **React Hook Form + Zod** validation
- Data saved in **localStorage**, with a "Reset data" button
- 600 realistic demo orders from a **seeded random generator** (same data on every visit), with a festive-season spike
- **Tailwind CSS v4**, responsive layout, automatic dark mode
- **13 tests** (Vitest + React Testing Library), run by GitHub Actions on every push

## Tech stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS · Recharts · React Hook Form · Zod · Vitest · React Testing Library · GitHub Actions · GitHub Pages

## How it works

```
src/app/                 routes: layout.tsx (shell + provider), page.tsx, orders/page.tsx
src/lib/types.ts         Order type and the allowed cities, categories, statuses
src/lib/data.ts          seeded generator for the demo orders
src/lib/analytics.ts     pure functions: KPIs, monthly revenue, by category, top cities
src/lib/table.ts         pure function: filter → sort → paginate the orders table
src/lib/schema.ts        Zod schema = the single definition of a valid order
src/lib/ordersStore.tsx  Context + useReducer + localStorage (add / update / delete / reset)
src/components/          Dashboard, Charts, KpiCard, OrdersManager, OrderForm, Nav
```

1. **One source of data.** `OrdersProvider` (in the root layout) holds the orders with `useReducer`. Every page reads them through the `useOrders()` hook.
2. **Numbers are derived, never stored.** The dashboard passes the orders through small pure functions in `analytics.ts`, wrapped in `useMemo`. Because they are pure, they are easy to unit test.
3. **Static export.** `output: 'export'` in `next.config.ts` makes `next build` write plain HTML to `out/`. The pages are pre-rendered with the demo data; saved changes are loaded from localStorage after the page opens (in a `useEffect`), which avoids hydration mismatches.
4. **Forms.** `OrderForm` uses React Hook Form with `zodResolver(orderSchema)`. The schema checks each field, shows the error under it, and converts the number inputs from text to numbers.
5. **Table.** `queryOrders()` filters by search text and status, sorts by the clicked column and returns one page of rows plus the page count.

## Run it locally

```bash
npm install
npm run dev     # http://localhost:3000
npm test
npm run build   # static site in out/
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml` (install, test, build with the repo name as the base path, publish `out/` to GitHub Pages). Set **Settings → Pages → Source** to **GitHub Actions** once.

## Ideas to extend

- Export the filtered orders to CSV
- Server data with a Next.js Route Handler and a real database (PostgreSQL or MongoDB)
- Sign-in with NextAuth so each user sees their own store
