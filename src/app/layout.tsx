import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({ src: "../fonts/Inter.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
// Shows until basis33 arrives, or if its host is ever down.
const pixel = localFont({ src: "../fonts/VT323.woff2", weight: "400", variable: "--font-pixel", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://nahianport-nahnay-s-projects.vercel.app"),
  openGraph: { type: "website", siteName: "Nahian Sajid", images: ["/og.jpg"] },
  twitter: { card: "summary_large_image" },
  title: { default: "Nahian Sajid - Software & Hardware", template: "%s | Nahian Sajid" },
  description:
    "Nahian Sajid is a computer engineer in Calgary and the founder of Hiantra. AI agents, mobile apps, embedded devices and chip design.",
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${pixel.variable}`}>
      <head>
        <link rel="stylesheet" href="https://db.onlinewebfonts.com/c/d08bafd725a4cfc309efb5a88e0b63a5?family=basis33" />
      </head>
      <body>{children}</body>
    </html>
  );
}
