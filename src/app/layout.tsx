import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  title: { default: "Zero → Hero JavaScript — Learn JS the Deep Way", template: "%s · Zero → Hero JS" },
  description:
    "Two interactive tracks: Core JavaScript from zero to hero, and Engine In-Depth — V8 internals, memory, the event loop, GC. Every example runs on the page.",
  openGraph: {
    title: "Zero → Hero JavaScript",
    description: "Two interactive tracks, 170+ runnable examples, and a quiz arena. Every example runs on the page.",
    url: BASE,
    siteName: "Zero → Hero JavaScript",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Zero → Hero JavaScript",
    description: "Master every fundamental, then go inside the engine itself. Fully interactive.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0d14" },
    { media: "(prefers-color-scheme: light)", color: "#f6f7fa" },
  ],
};

/**
 * Runs synchronously before first paint (no theme flash):
 * restores the saved theme, else falls back to the OS preference.
 * Mirrors the "prevent flash before hydration" pattern from the Next.js docs.
 */
const THEME_INIT = `(function(){try{var t=localStorage.getItem("jshero-theme");var d=t==="dark"||t==="light"?t:(window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.setAttribute("data-theme",d)}catch(e){document.documentElement.setAttribute("data-theme","dark")}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body className="antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-js focus:px-4 focus:py-2 focus:font-semibold focus:text-[#161302]"
        >
          Skip to content
        </a>
        <div className="bg-blobs" />
        <Nav />
        <main id="main" className="pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
