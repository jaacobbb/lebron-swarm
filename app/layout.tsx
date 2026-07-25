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
  title: "LEGACY//SHIFT — 100 Simulated Basketball Minds",
  description:
    "100 simulated basketball personalities. One headline. A measurable rewrite of history. An interactive experiment measuring how LeBron joining the 76ers changes simulated GOAT opinions.",
  openGraph: {
    title: "LEGACY//SHIFT",
    description:
      "Can one breaking-news headline rewrite basketball history before LeBron plays a game?",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LEGACY//SHIFT",
    description:
      "100 simulated basketball minds. One headline. A measurable rewrite of history.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[--bg] text-[--text]">
        {children}
      </body>
    </html>
  );
}
