# MOW OS — MEALS ON WHEELS
**Stop. Scan. Eat. Refresh.** | Complete Food Cart Management System

## Overview
MOW OS is a complete, production-oriented management suite for **MEALS ON WHEELS (Fast Food & Mojito Café)** combining:
1. **Customer QR Ordering Portal** (`/customer?table=<qr_token>`) — Zero login/OTP, mobile-first, English & Tamil, multi-phone shared table sessions, live bill, counter-only payment notice.
2. **Desktop-First POS & Order Management** — Dine-in, Takeaway daily tokens, manual Swiggy/Zomato entries, offline IndexedDB queue & sync.
3. **Incremental KOT & Thermal Printing** — Zero prices on KOTs, incremental KOTs for additional orders, cancellation tickets, duplicate reprints, and Windows ESC/POS local printer bridge (`58mm` / `80mm`).
4. **Counter Billing & MOW Rewards** — Server-calculated totals, optional configurable tax, Cash/Physical UPI QR/Split payments, idempotency protection, and MOW Rewards (*Eat. Earn. Repeat.*).
5. **Back-Office Operations** — Menu & CSV import/export, Inventory & recipe stock deductions, Suppliers & Purchases, Expenses, Loans & P&L Finance, Reports (CSV/Excel/PDF), Staff RBAC & Audit Logs.

## Quick Start (Local Development / Demo Mode)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the server (Express API + Vite frontend on port 3000):
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.
   - On first run, claim your **Owner Account** on the login screen.
   - Use **Staff Management** inside the dashboard to create Manager and Cashier accounts.
   - Click **Customer QR Preview** or open **Tables** to generate/download QR codes for each table.

## Windows One-Click Startup & Auto-Start Printer Bridge
- Run `scripts\start-mow.bat` to build and launch MOW OS on `http://localhost:3000`.
- Run `printer-bridge\install-autostart.bat` once on your Windows POS computer to install the background local ESC/POS bridge auto-start (Windows Startup folder + logon task) and start automatic printer discovery immediately.
- Run `printer-bridge\start-bridge.bat` to run the bridge manually in a console window if you want to inspect logs or view the 6-digit Pairing PIN.
- Run `printer-bridge\uninstall-autostart.bat` to remove Windows auto-start.

## Automatic Thermal Printer Setup (Windows USB 58mm / 80mm ESC/POS)
1. Plug in your USB 58mm or 80mm thermal printer on Windows and install its manufacturer Windows printer driver (visible under *Devices and Printers* / *Printers & Scanners*).
2. Double-click `printer-bridge\install-autostart.bat` (requires Node.js 18+ installed on Windows).
   - The bridge binds **strictly to `127.0.0.1`** (never exposed to the public internet), restricts CORS to authorized MOW OS origins (no wildcard `*`), and requires local token pairing.
3. Open MOW OS -> **POS** or **KOT / Kitchen**:
   - MOW OS automatically scans `127.0.0.1` (`9100–9102`) with zero manual URL entry.
   - It enumerates Windows printers, detects the configured default thermal printer (`58mm` or `80mm`), connects automatically, and remembers your selected printer across restarts.
   - Status indicators shown live in POS: **Searching for Printer**, **Printer Connected**, **Printer Offline**, **Print Failed**, **Reconnecting**.
   - Pending or failed print jobs persist across outages, prevent accidental duplicate prints, and mark manual reprints clearly as **DUPLICATE REPRINT**.

> Note: Browser USB/printer auto-detection cannot access Windows spooler/USB thermal printers directly without the local Windows bridge service running (`printer-bridge\server.js`) and Windows user permissions.

## Supabase PostgreSQL Migration
SQL migrations and the official 76-item MOW menu seed are included in:
- `supabase/migrations/001_initial_schema.sql`
- `supabase/seed.sql`

Apply these files in the Supabase SQL Editor when provisioning a hosted Supabase PostgreSQL project, and configure `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env`.

## Automated Testing
Run all 13 acceptance tests plus automatic printer discovery, bridge security, and duplicate-prevention tests:
```bash
npm test
```

## Known Limitations & Hardware Dependencies
- **Physical ESC/POS Thermal Printer**: Because no physical Windows OS or USB thermal printer is attached inside the Linux cloud/dev container, physical Windows `Win32_Printer` enumeration, `winspool.drv` raw printing, and paper cutting must be verified on your Windows POS terminal using `printer-bridge\install-autostart.bat`. Browser print fallback is always available.
- **Local vs Supabase Mode**: Out of the box, MOW OS runs against its embedded SQLite relational database (`data/mow_os.sqlite`) so all features work immediately without external credentials.

