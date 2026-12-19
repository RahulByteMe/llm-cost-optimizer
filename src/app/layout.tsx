import type { Metadata } from "next";
import "./globals.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: "TrimLine — Cut your LLM bill before your next invoice",
  description:
    "Free deterministic LLM cost optimizer across OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Meta Llama on Groq. No login required.",
  openGraph: {
    title: "TrimLine — LLM Cost Optimizer by Meterline",
    description:
      "Find cheaper quality-matched models, prompt caching gains, batch pricing, and routing savings without double-counting.",
    type: "website",
    siteName: "TrimLine",
  },
  twitter: {
    card: "summary_large_image",
    title: "TrimLine — Cut your LLM bill before your next invoice",
    description:
      "Source-backed LLM API cost breakdown across six providers. Free, no login required.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-emerald-100 selection:text-emerald-950">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#111318] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
