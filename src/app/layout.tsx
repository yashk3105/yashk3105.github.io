import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/portfolio";
import { personJsonLd, siteUrl } from "@/lib/site";

const sans = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap", preload: false });
const title = `${profile.name} | ${profile.title}`, image = { url: "/og.png", width: 1200, height: 630, alt: `${profile.name}: ${profile.headline}` };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s | ${profile.name}` },
  description: profile.description, applicationName: profile.name, authors: [{ name: profile.name, url: siteUrl }], creator: profile.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: profile.name, title, description: profile.description, locale: "en_US", images: [image] },
  twitter: { card: "summary_large_image", title, description: profile.description, images: [image] },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }] },
  formatDetection: { email: false, telephone: false, address: false },
};
export const viewport: Viewport = { themeColor: "#090a0f", colorScheme: "dark light" };

/** Runs before the first paint, so a saved light theme never flashes dark. */
const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
