# Automated Tests

This file lists every automated test in the repository, what it verifies, and how to run it.

## How to run

```bash
npm test          # single run (Vitest, same command used in CI)
npm run test:watch # watch mode during local development
```

Type-checking and linting run alongside tests in `.github/workflows/ci.yml`:

```bash
npm run typecheck
npm run lint
```

## Test inventory (13 tests total)

### `tests/cost-engine.test.ts` (8 tests)
1. **Base monthly cost calculation** — verifies published per-token pricing arithmetic (`gpt-6.3-astra`: 1M input @ `$8` + 0.5M output @ `$40` = `$28.00`).
2. **Long-context pricing step-up** — verifies `claude-haiku-5.5` switches automatically from `$0.10/$0.50` to `$0.50/$2.50` above 100K input tokens.
3. **Non-double-counting waterfall proof** — verifies exact additive invariant (`currentMonthlyCost - sum(levers) === optimizedMonthlyCost`), verifies prompt caching is computed on the **recommended** model rather than the replaced model, and verifies Meterline's 20% discount applies only to post-routing spend.
4. **Classification downgrade & unsupported levers** — verifies nightly ticket tagging downgrades to `llama-3.1-8b-instant` and sets caching, batch, and routing savings to `$0` when unsupported / already cheapest.
5. **Quality requirement guard ("must stay frontier")** — verifies agentic workloads flagged `"must stay frontier"` never downgrade below the `frontier` tier.
6. **Honest minimal-savings detection** — verifies already-efficient small workloads return `savingsBand: "minimal"` (`< $50/mo`) and `$0` downgrade savings.
7. **High-savings band detection** — verifies multi-line unoptimized workloads above `$1,000/mo` return `savingsBand: "high"` with exact `annualSavings = monthlySavings * 12`.
8. **Top 3 model comparison table** — verifies three eligible alternatives are returned with exact `deltaFromCurrent` values.

### `tests/schema.test.ts` (5 tests)
1. **Valid structured LLM intake output** — confirms valid JSON passes Zod validation and preserves `inferredFields` markers.
2. **Markdown-fenced JSON parsing** — confirms ` ```json ... ``` ` wrappers from LLM responses are stripped cleanly before validation.
3. **Malformed JSON graceful fallback** — confirms broken JSON never throws and returns a clear user-facing error.
4. **Hallucinated model & provider mismatch rejection** — rejects unknown model IDs (`gpt-99-magic`) and mismatched provider/model pairs (`openai` + `claude-sonnet-5.5`).
5. **Out-of-range numeric validation** — rejects invalid shares such as `batchableShare: 1.5`.
