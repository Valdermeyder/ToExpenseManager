# To ExpenseManager CSV Converter

Convert CSV exports from supported banks into Expense Manager format.

The application is being migrated to Next.js. The new app lives in `src/` (App Router): the landing page hosts the CSV upload form, and `POST /api/convert` reuses the legacy bank converters to return the converted CSV.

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
