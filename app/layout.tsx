import type { Metadata, Viewport } from "next";
import { Jost, Yeseva_One } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { SceneRoot } from "@/components/scene/SceneRoot";
import { siteConfig } from "@/config/site";
import { t } from "@/content/strings";
import { firstFrameScript, lookCss, lookScript } from "@/lib/look";
import "./globals.css";

/** Headings: thick and thin strokes that turn like folded ribbon. One weight. */
const display = Yeseva_One({
  subsets: ["latin"],
  variable: "--font-face-display",
  display: "swap",
  weight: "400",
});

/** Everything else: a plain geometric sans. */
const body = Jost({
  subsets: ["latin"],
  variable: "--font-face-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: t.meta.homeTitle, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: t.meta.homeTitle,
    description: siteConfig.description,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: t.meta.homeTitle,
    description: siteConfig.description,
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  // The header is a band of wrapping paper, so the phone's status bar matches it.
  themeColor: siteConfig.colors.paper,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={siteConfig.locale}
      dir={siteConfig.direction}
      data-look={siteConfig.look}
      className={`${display.variable} ${body.variable}`}
      // A previewed or picked look (?look=gold) changes data-look before React starts.
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: lookCss() }} />
        <script dangerouslySetInnerHTML={{ __html: `${lookScript};${firstFrameScript}` }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-canvas font-sans text-ink antialiased">
        <a href="#main" className="skip-link">
          {t.nav.skipToContent}
        </a>
        <MotionProvider>
          <ToastProvider>
            <Header />
            {/* Clipped at the window's sides: things slide and swing in from there, and a phone zooms out
                to fit anything wider than itself. */}
            <div className="flex-1 overflow-x-clip">{children}</div>
            <Footer />
            <SceneRoot />
          </ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
