import { SiteHeader } from "@/components/site-header";

const banks = [
  "Citi",
  "Santander",
  "Velobank",
  "Revolut",
  "Monobank",
  "Pekao",
  "PKO",
  "Nest",
];

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto w-full max-w-5xl px-6 pt-20 pb-16 sm:pt-28 sm:pb-24">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            Bank CSV → Expense Manager
          </p>
          <h1 className="mt-6 max-w-3xl text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
            Turn bank exports into Expense Manager-ready CSV.
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
            Pick the bank your statement comes from, upload its CSV export, and
            get back a clean file ready to import into Expense Manager.
          </p>

          <p className="mt-10 inline-flex items-center gap-3 rounded-full border border-border bg-muted px-4 py-2 font-mono text-xs text-muted-foreground">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent"
            />
            Next.js migration in progress — upload form arrives next
          </p>
        </section>

        <section
          id="supported-banks"
          aria-labelledby="supported-banks-heading"
          className="mx-auto w-full max-w-5xl scroll-mt-8 px-6 pb-20 sm:pb-28"
        >
          <h2
            id="supported-banks-heading"
            className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground"
          >
            Supported banks
          </h2>
          <ul className="mt-5 grid grid-cols-2 border-t border-l border-border sm:grid-cols-4">
            {banks.map((bank) => (
              <li
                key={bank}
                className="border-r border-b border-border px-4 py-3.5 font-mono text-sm"
              >
                {bank}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-6 font-mono text-xs text-muted-foreground">
          <p>To ExpenseManager</p>
          <p>Next.js</p>
        </div>
      </footer>
    </div>
  );
}
