"use client";

import Link from "next/link";
import { useEffect } from "react";
import { buttonClass, container, pageTitle } from "@/components/ui/styles";
import { t } from "@/content/strings";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className={`${container} py-16 sm:py-24`}>
      <div role="alert" className="mx-auto max-w-3xl text-center">
        <h1 className={pageTitle}>{t.errors.genericTitle}</h1>
        <p className="mt-4 text-lg text-ink-soft">{t.errors.genericBody}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className={buttonClass("primary", "lg")}>
            {t.common.tryAgain}
          </button>
          <Link href="/" className={buttonClass("secondary", "lg")}>
            {t.common.goHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
