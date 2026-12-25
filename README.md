# Global Buyer Research & Management Dashboard

A frontend-only, responsive SaaS CRM dashboard built with **React**, **Vite**, **Bootstrap 5**, **React Router**, **Chart.js**, **SheetJS (`xlsx`)**, **Lucide React**, and **LocalStorage**.

Designed for recruitment agencies, US staffing professionals, recruiters, and business development managers (BDMs) to discover, import (simulated), manually research, organize, and export international recruitment buyer records.

## Important Notice on Data & API Adapters
- This application is **frontend-only** with no backend or database.
- All preloaded buyer records, discovery catalog items, and simulated API import responses use **clearly labelled synthetic sample data** (with `.example` domains). They do not represent real companies, contacts, or live external API results.
- The API import workflow in `src/utils/mockApiAdapter.js` defines an adapter interface ready for an authorized external provider in the future (via a secure backend proxy). No real endpoints or API credentials are invented or embedded.

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the local URL shown in the terminal (default: `http://localhost:5173`).

## Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
  components/   # Shared layout, sidebar, top navbar, modals, cards, badges, forms, pagination
  context/      # BuyerContext (LocalStorage persistence, CRUD, activity log, settings, toasts)
  data/         # Constants, clearly labelled seed records, sample discovery catalog
  pages/        # Dashboard, Find Buyers, API Export, Manual Research, Buyer Database, Export Reports, Settings
  utils/        # LocalStorage helpers, validation, formatting/dedup, SheetJS/CSV export, mock API adapter
  App.jsx       # Router configuration
  main.jsx      # Application entry point
  index.css     # SaaS styling & Bootstrap 5 theme overrides
```
