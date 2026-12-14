# StockPilot — Inventory Management Dashboard

A full-stack inventory and stock movement manager for small shops, college stores and offices.

## Features
- Dashboard: product count, stock units, inventory value and reorder alerts.
- Add, edit and delete products with unique SKUs.
- Record stock received (IN) and issued (OUT).
- Prevents issuing more units than available.
- Low-stock and out-of-stock indicators.
- Search and filter by category or stock status.
- Stock movement history.
- Responsive layout and dark mode.
- JSON file persistence.

## Tech stack
HTML, CSS, Vanilla JavaScript, Node.js built-in HTTP server and JSON storage. No third-party npm packages.

## Run
Requires Node.js 18+.
1. Open this folder in VS Code (the folder containing `package.json` and `server.js`).
2. Run `npm.cmd start` in the terminal.
3. Visit http://localhost:3000

No `npm install` is needed.

## API
- GET `/api/health`
- GET `/api/dashboard`
- GET `/api/products`
- POST `/api/products`
- PATCH `/api/products/:id`
- DELETE `/api/products/:id`
- POST `/api/products/:id/movement`
- GET `/api/movements`

Demo records are fictional and stored in `data/`. This is a local portfolio project, not a production system; it does not include authentication, multi-user access, cloud backup, barcode scanning or supplier integrations.
