import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 text-sm text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-medium text-[#111318]">
            TrimLine <span className="font-normal text-[var(--ink-muted)]">· built for Meterline (fictional company)</span>
          </p>
          <p className="mt-1 text-xs">
            Provider list prices verified December 19, 2026. All calculations run deterministically in TypeScript.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
          <Link
            href="/methodology"
            className="transition-colors hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            Pricing &amp; lever math
          </Link>
          <Link
            href="/#calculator"
            className="transition-colors hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            Optimizer
          </Link>
          <Link
            href="/#faq"
            className="transition-colors hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            Privacy &amp; FAQ
          </Link>
        </div>
      </div>
    </footer>
  );
}
