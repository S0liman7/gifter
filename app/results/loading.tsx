import { container } from "@/components/ui/styles";
import { t } from "@/content/strings";

export default function ResultsLoading() {
  return (
    <main id="main" className={`${container} pt-10`} aria-busy="true">
      <div role="status" className="flex flex-col items-center gap-5 py-10 text-center">
        <svg viewBox="0 0 120 110" className="rattles w-28" aria-hidden="true" focusable="false">
          <rect x="22" y="44" width="76" height="56" rx="4" className="fill-primary" />
          <rect x="16" y="30" width="88" height="18" rx="4" className="fill-primary" />
          <rect x="54" y="30" width="12" height="70" className="fill-badge" />
          <path d="M60 30c-6-14-26-18-26-7 0 7 14 7 26 7zM60 30c6-14 26-18 26-7 0 7-14 7-26 7z" className="fill-badge" />
        </svg>
        <p className="font-display text-3xl text-heading">{t.quiz.finishing}</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="label-lg h-72 animate-pulse bg-panel" />
        ))}
      </div>
    </main>
  );
}
