import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Newsreader stands in for iA Writer Quattro \u2014 swap in self-hosted iA
// Writer woff2 by overriding --font-prose-stack in globals.css.
const newsreader = Newsreader({
  variable: "--font-prose-stack",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Fully Human",
  description:
    "Rewrite AI drafts into your own words. A diff-gated writing space.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
