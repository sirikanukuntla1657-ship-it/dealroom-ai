import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DealRoom AI — Revenue Intelligence War Room",
  description:
    "Enterprise B2B SaaS War Room powered by Hindsight Memory, Groq Inference, and Band AI Multi-Agent Collaboration.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
