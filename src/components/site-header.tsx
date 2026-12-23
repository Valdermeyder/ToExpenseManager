import Link from "next/link";

const navLinkClassName =
  "rounded-sm font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-md bg-accent text-accent-foreground"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-tight">
            To ExpenseManager
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-6">
          <a href="#converter" className={navLinkClassName}>
            Converter
          </a>
          <a href="#supported-banks" className={navLinkClassName}>
            Banks
          </a>
        </nav>
      </div>
    </header>
  );
}
