import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chai With Chapters ☕📖 — Where Stories Meet Souls",
  description:
    "A premium gamified book club platform. Join discussions, track your reading streak, earn badges, and discover your next favorite book over a cup of chai.",
  keywords: ["book club", "reading", "community", "chai", "gamification", "books"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
