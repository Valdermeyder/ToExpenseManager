import { ConverterForm } from "@/components/converter-form";
import { SiteHeader } from "@/components/site-header";
import { banks } from "@/lib/banks";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto w-full max-w-5xl px-6 pt-16 pb-10 sm:pt-20 sm:pb-14">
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
        </section>

        <section
          id="converter"
          aria-labelledby="converter-heading"
          className="mx-auto w-full max-w-5xl scroll-mt-8 px-6 pb-16 sm:pb-20"
        >
          <div className="grid gap-8 rounded-xl border border-border p-6 sm:p-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
            <div>
              <h2
                id="converter-heading"
                className="text-2xl font-semibold tracking-tight sm:text-3xl"
              >
                Convert a statement
              </h2>
              <p className="mt-3 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
                Choose the bank, add its CSV export, and optionally attach a
                categories mapping from a local file or Google Drive. The
                converted file downloads right away.
              </p>
              <p className="mt-6 max-w-xs font-mono text-xs leading-relaxed text-muted-foreground">
                Processed on the server. Files are never stored.
              </p>
            </div>
            <ConverterForm />
          </div>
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
                key={bank.id}
                className="border-r border-b border-border px-4 py-3.5 font-mono text-sm"
              >
                {bank.label}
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
