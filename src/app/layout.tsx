import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({ src: "../fonts/Geist.woff2", weight: "100 900", variable: "--font-sans", display: "swap" });
const mono = localFont({ src: "../fonts/GeistMono.woff2", weight: "100 900", variable: "--font-mono", display: "swap" });
const serif = localFont({ src: "../fonts/InstrumentSerif.woff2", weight: "400", variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Nahian Sajid, computer engineer", template: "%s | Nahian Sajid" },
  description:
    "Nahian Sajid is a computer engineer in Calgary and the founder of Hiantra. AI agents, mobile apps, embedded devices and chip design.",
};

export const viewport: Viewport = { themeColor: "#0f110d" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
