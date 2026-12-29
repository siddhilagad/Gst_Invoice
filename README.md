# GST Invoices

A small single-user GST invoicing app built with React, Vite, React Router, Express and SQLite (`better-sqlite3`). It creates invoices, calculates GST on the server, tracks full or partial payments, and derives each balance and payment status from the payment history.

## Requirements

- Node.js 20 or newer
- npm

## Install and run on a new computer

1. Clone or download this repository.
2. Install the server dependencies and create its local environment file:

   ```sh
   cd Gst_Invoice/server
   npm install
   cp .env.example .env
   ```

3. In a second terminal, install the client dependencies:

   ```sh
   cd Gst_Invoice/client
   npm install
   ```

4. Start the Express API and SQLite-backed app from the server directory:

   ```sh
   cd Gst_Invoice/server
   npm run dev
   ```

5. Start Vite in the client directory (a separate terminal):

   ```sh
   cd Gst_Invoice/client
   npm run dev
   ```

   Open the local URL printed by Vite (usually `http://localhost:5173`). Vite proxies `/api` requests to Express on port 3000.

The server creates the SQLite database and tables on first start. The default database file is `server/data/gst-invoice.db` when started from the server directory. `server/.env.example` documents `PORT` and `DB_PATH`; copy it to `server/.env` and change either value if needed.

## Production build

Build the client and then start the server:

```sh
cd Gst_Invoice/client
npm run build
cd ../server
npm start
```

Express serves the built client from `client/dist` and handles React page routes. Open `http://localhost:3000` (or the configured `PORT`). Run the build again whenever client source changes.

## Tests

The server tests use Vitest and Supertest. Database-backed API tests create a fresh in-memory SQLite database for each test; they do not write to the local database file.

```sh
cd Gst_Invoice/server
npm test
```

The tests cover the required Maharashtra and Karnataka GST totals, per-item tax rounding, invoice validation, the payment/balance/status flow, and 404 responses.

## API overview

- `POST /api/invoices` — create an invoice
- `GET /api/invoices` — invoice list and server-calculated summary
- `GET /api/invoices/:id` — invoice details and payment history
- `POST /api/invoices/:id/payments` — record a full or partial payment

Money amounts from the client are decimal rupee strings. The API parses those strings into integer paise. Monetary calculations and SQLite storage use integer paise; the client never computes tax or invoice totals.

## Assumptions and scope

- This is a single-shop, single-user app. There is no login, role management, customer master, or multi-tenant support.
- The shop is registered in Maharashtra. Maharashtra invoices use CGST and SGST; invoices for other supported Indian states and union territories use IGST.
- Allowed GST rates are 0%, 5%, 18%, and 40%. Tax is rounded separately per invoice item using the assignment's formulas.
- Invoice numbers are generated from database IDs (`INV-0001`, `INV-0002`, …). Deleting invoices is not exposed by the API, so numbers are not intentionally reused.
- Payment dates use the server's current UTC date. Payment balance and status are derived from saved payments, never stored as invoice fields.
- The application validates required fields, state, date, quantity, decimal precision, GST rates, and safe integer bounds on the server.

## Unfinished

PDF generation, invoice editing/deletion, payment-method metadata, authentication, and automated browser/UI tests are outside this assignment's scope. The app is intended as a learning project, not a complete tax-compliance product.
