import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FIFA World Cup 2026 Prediction Bracket | Dextro Devs",
  description: "Predict the outcome of every FIFA World Cup 2026 group, customize third-place wildcards, run the complete knockout bracket, and generate a downloadable poster PNG of your bracket!",
  keywords: ["FIFA World Cup 2026", "World Cup Predictor", "Tournament Bracket", "World Cup 2026 Bracket", "Dextro Devs", "Football predictions"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
