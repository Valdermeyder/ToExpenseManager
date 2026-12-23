# To ExpenseManager CSV Converter

Convert CSV exports from supported banks into Expense Manager format.

The application is being migrated to Next.js. The new app lives in `src/` (App Router) and currently ships the page shell; the upload form and bank converters are being moved over from the legacy Express app.

## Run locally (Next.js)

```bash
npm install
npm run dev
```

The app will be served on http://localhost:3000/.

## Legacy Express app

The original Express app and converter modules remain at the repository root until the migration is complete:

```bash
npm start
```

## Checks

```bash
npm run lint
npm test
```
