import { ArrowDownRight, CheckCircle2, Quote } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { OptimizerApp } from "@/components/OptimizerApp";

const MOCK_QUOTES = [
  {
    quote:
      "We moved our nightly classification job off our flagship model and saved $3,400/month the same afternoon.",
    author: "Ananya R.",
    role: "Staff Engineer, SupportOps",
  },
  {
    quote:
      "Finally a cost calculator that shows caching after downgrade instead of inventing fake 90% savings.",
    author: "Marcus T.",
    role: "CTO, Seed-stage SaaS",
  },
  {
    quote:
      "Shared the report link with our CFO and got approval to optimize our routing gateway in one Slack thread.",
    author: "Priya K.",
    role: "Engineering Lead, FinTech",
  },
];

const FAQS = [
  {
    q: "Is my data stored?",
    a: "No login is required to calculate your savings. Your workload inputs stay in your browser (localStorage) so they survive reloads. We only store a report on our server when you explicitly enter your email to save or share a link — and public shared URLs always strip your email and company name.",
  },
  {
    q: "How accurate is this?",
    a: "Every per-token rate comes directly from official provider pricing pages (checked December 19, 2026) and is documented in PRICING_SOURCES.md. Levers run sequentially — downgrade, caching, batch pricing, routing, then committed capacity — so savings are never double-counted. Real bills can still differ if reasoning models emit extra internal thinking tokens or if cache hit rates fall below 90%.",
  },
  {
    q: "Why should I trust your model quality tiers?",
    a: "Models are grouped into frontier, strong, and fast tiers per task type using public leaderboards (Artificial Analysis Intelligence Index v5.1, LiveBench) and official provider capability docs. Every placement and judgment call is written down in MODEL_TIERS.md. Always run a quick eval on your own prompts before switching production traffic.",
  },
  {
    q: "Does this tool use AI to calculate my savings?",
    a: "No. Every cost number, lever order, and model recommendation is 100% deterministic TypeScript verified by automated tests. AI is only used optionally in plain-English intake to turn your description into editable form fields — and the calculator works completely with AI turned off.",
  },
  {
    q: "What if my setup is already cheap?",
    a: "We say so plainly. If modeled savings are under $50/month, we tell you your stack is already lean instead of inventing fake recommendations, and offer a price-drop alert when providers cut rates for the models you already run.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        {/* Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Free · No login · 6 providers verified Dec 2026
          </p>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#111318] sm:text-5xl">
            Cut your LLM bill before your next invoice.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
            Describe your workloads and get an instant, source-backed savings breakdown across six providers — no login, no black-box math, no double-counted levers.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#calculator"
              className="inline-flex items-center gap-2 rounded-xl bg-[#111318] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              Calculate my savings
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="/methodology"
              className="inline-flex items-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[#111318] transition-colors hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              Inspect pricing &amp; math
            </a>
          </div>
        </section>

        {/* Live optimizer */}
        <div className="mt-12 sm:mt-16">
          <OptimizerApp />
        </div>

        {/* Social proof (explicitly labeled as mocked) */}
        <section
          aria-labelledby="social-proof-heading"
          className="mt-20 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="social-proof-heading"
              className="text-lg font-semibold text-[#111318]"
            >
              Built for teams tired of guessing LLM costs
            </h2>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
              Mocked quotes for prototype preview
            </span>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {MOCK_QUOTES.map((item) => (
              <figure
                key={item.author}
                className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4"
              >
                <div>
                  <Quote
                    className="h-4 w-4 text-emerald-600"
                    aria-hidden="true"
                  />
                  <blockquote className="mt-2 text-sm leading-relaxed text-[#111318]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="mt-4 text-xs text-[var(--ink-muted)]">
                  <span className="font-semibold text-[#111318]">
                    {item.author}
                  </span>{" "}
                  · {item.role}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="mx-auto mt-20 max-w-3xl scroll-mt-20"
        >
          <h2
            id="faq-heading"
            className="text-center text-2xl font-bold tracking-tight text-[#111318]"
          >
            Frequently asked questions
          </h2>
          <div className="mt-8 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            {FAQS.map((item) => (
              <details key={item.q} className="group px-5 py-4 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[#111318] focus-visible:outline-2 focus-visible:outline-emerald-600">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 font-mono text-base text-[var(--ink-muted)] transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
