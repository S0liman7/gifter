import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass, container, pageTitle } from "@/components/ui/styles";
import { t } from "@/content/strings";

export const metadata: Metadata = {
  title: t.meta.notFoundTitle,
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="main" className={`${container} py-16 sm:py-24`}>
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <svg viewBox="0 0 120 110" className="set-down w-32 overflow-visible" aria-hidden="true" focusable="false">
          <rect x="22" y="48" width="76" height="52" rx="3" className="fill-surface stroke-primary" strokeWidth="3" />
          <g transform="rotate(-16 60 40)">
            <rect x="16" y="26" width="88" height="18" rx="3" className="fill-surface stroke-primary" strokeWidth="3" />
          </g>
          <text x="60" y="85" textAnchor="middle" className="fill-primary font-display" fontSize="28">
            ?
          </text>
        </svg>
        <h1 className={`mt-6 ${pageTitle}`}>{t.errors.notFoundTitle}</h1>
        <p className="mt-4 text-lg text-ink-soft">{t.errors.notFoundBody}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/quiz" className={buttonClass("primary", "lg")}>
            {t.common.startQuiz}
          </Link>
          <Link href="/" className={buttonClass("secondary", "lg")}>
            {t.common.goHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
