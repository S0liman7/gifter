"use client";

import { siteConfig } from "@/config/site";
import { t } from "@/content/strings";

/** Last-resort error screen when the root layout itself fails. Uses inline styles only. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const c = siteConfig.colors;
  return (
    <html lang={siteConfig.locale} dir={siteConfig.direction}>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: c.background,
          color: c.ink,
          fontFamily: "system-ui, sans-serif",
          padding: 24,
        }}
      >
        <main role="alert" style={{ maxWidth: 480, textAlign: "center" }}>
          <h1 style={{ color: c.heading, fontSize: 36, margin: 0 }}>{t.errors.genericTitle}</h1>
          <p style={{ color: c.inkSoft, fontSize: 18 }}>{t.errors.genericBody}</p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 16,
              minHeight: 48,
              padding: "0 24px",
              borderRadius: 6,
              border: 0,
              background: c.primary,
              color: c.onPrimary,
              fontSize: 16,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {t.common.tryAgain}
          </button>
        </main>
      </body>
    </html>
  );
}
