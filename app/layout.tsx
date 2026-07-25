import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "NoLoop Insurer Portal — Review Queue & Adjudication",
  description: "Insurance adjudicator portal with AI summaries, confidence scoring, fraud scoring, and manual overrides.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#fbf8f3] text-slate-900 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
