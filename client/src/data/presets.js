export const DEFAULT_PRESET = [
  {
    id: "support-bot",
    label: "Support chatbot",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40000,
    avgInputTokens: 3500,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.65,
    batchableShare: 0,
  },
  {
    id: "ticket-tagger",
    label: "Nightly ticket tagging",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 200000,
    avgInputTokens: 800,
    avgOutputTokens: 50,
    taskType: "classification",
    qualityRequirement: "cheapest",
    repeatedPrefixShare: 0.25,
    batchableShare: 1.0,
  },
];

export const RAG_PRESET = [
  {
    id: "rag-copilot",
    label: "Docs RAG copilot",
    provider: "anthropic",
    modelId: "claude-fable-5.2",
    requestsPerMonth: 25000,
    avgInputTokens: 6000,
    avgOutputTokens: 500,
    taskType: "rag_qa",
    qualityRequirement: "frontier",
    repeatedPrefixShare: 0.5,
    batchableShare: 0,
  },
  {
    id: "eval-suite",
    label: "Nightly eval summariser",
    provider: "anthropic",
    modelId: "claude-opus-5.5",
    requestsPerMonth: 15000,
    avgInputTokens: 4000,
    avgOutputTokens: 600,
    taskType: "summarisation",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.3,
    batchableShare: 1.0,
  },
];

export const LEAN_PRESET = [
  {
    id: "lean-classifier",
    label: "Lightweight email router",
    provider: "groq",
    modelId: "llama-3.1-8b-instant",
    requestsPerMonth: 60000,
    avgInputTokens: 400,
    avgOutputTokens: 80,
    taskType: "classification",
    qualityRequirement: "cheapest",
    repeatedPrefixShare: 0,
    batchableShare: 0,
  },
];

export const MOCK_QUOTES = [
  {
    quote: "We moved our nightly classification job off our flagship model and saved $3,400/month the same afternoon.",
    author: "Ananya R., Staff Engineer, SupportOps",
  },
  {
    quote: "Finally a cost calculator that shows caching after downgrade instead of inventing fake 90% savings.",
    author: "Marcus T., CTO, Seed-stage SaaS",
  },
  {
    quote: "Shared the report link with our CFO and got approval to optimize our routing gateway in one Slack thread.",
    author: "Priya K., Engineering Lead, FinTech",
  },
];

export const FAQS = [
  {
    q: "Is my data stored?",
    a: "No login is required. Inputs stay in your browser (localStorage) across reloads. Reports are only stored on our server if you explicitly save one with your email — and public shared URLs strip email and company name.",
  },
  {
    q: "How accurate is this?",
    a: "Every rate comes from official provider pricing pages (checked Dec 19, 2026) listed in PRICING_SOURCES.md. Levers run sequentially so savings are never double-counted. Real bills can still differ with reasoning tokens or lower cache hit rates.",
  },
  {
    q: "Why should I trust your model quality tiers?",
    a: "Models are grouped into frontier, strong, and fast tiers per task type using Artificial Analysis v5.1, LiveBench, and provider docs (see MODEL_TIERS.md). Always run a quick eval on your own prompts before switching production traffic.",
  },
  {
    q: "Does this tool use AI to calculate my savings?",
    a: "No. All cost math and model recommendations are deterministic JavaScript backed by automated tests. AI is only used optionally to turn plain-English descriptions into editable form fields.",
  },
  {
    q: "What if my setup is already cheap?",
    a: "We tell you plainly. If modeled savings are under $50/month, we say your stack is already lean instead of inventing savings, and offer a price-drop alert instead.",
  },
];
