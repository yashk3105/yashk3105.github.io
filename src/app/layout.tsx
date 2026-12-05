import { MatrixLayer } from "@/components/matrix/MatrixLayer";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/data/site";
import { personJsonLd } from "@/lib/seo";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CommandPaletteLauncher } from "@/components/layout/CommandPaletteLauncher";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { Intro } from "@/components/layout/Intro";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Spotlight } from "@/components/ui/Spotlight";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
  axes: ["wdth", "opsz"],
});
const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"],
  preload: false, // labels only; not needed for first paint
});

const title = `${site.name} | ${site.title}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  keywords: [
    "Yash Khairnar",
    "Forward Deployed Engineer",
    "AI Engineer",
    "Agentic AI",
    "Clinical AI",
    "Technical Lead",
    "Data Engineering",
    "Healthcare AI",
    "IBM",
    "Atlanta",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: site.name,
    title,
    description: site.description,
    locale: "en_US",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: `${site.name}: ${site.title}` }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }] },
  formatDetection: { email: false, telephone: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b1030" },
    { media: "(prefers-color-scheme: light)", color: "#f4f4fa" },
  ],
  colorScheme: "dark light",
};

/** Runs before paint: applies the saved/system theme and marks JS as available. */
const themeScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var p=localStorage.getItem('theme')||'system';var t=p==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):p;d.dataset.theme=t;d.dataset.themePref=p;if(localStorage.getItem('matrix')!=='off'){d.dataset.matrix='on';d.dataset.theme='dark'}if(sessionStorage.getItem('intro')||location.hash)d.classList.add('intro-done');else{sessionStorage.setItem('intro','1');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.style.setProperty('--intro-delay','2.2s');setTimeout(function(){d.classList.add('intro-done')},2900)}}catch(e){document.documentElement.dataset.theme='dark'}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${bricolage.variable} ${mono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()) }}
        />
      </head>
      <body className="min-h-screen overflow-x-clip">
        <Intro />
        <Spotlight />
        <MatrixLayer />
        <SmoothScroll />
        <a
          href="#main"
          className="sr-only-focusable fixed left-4 top-4 z-[100] rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-fg"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <CommandPaletteLauncher />
        <RevealObserver />
      </body>
    </html>
  );
}
