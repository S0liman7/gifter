import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/art/Icon";
import { PageBand } from "@/components/layout/PageBand";
import { buttonClass, container, pageTitle, sectionTitle } from "@/components/ui/styles";
import { siteConfig } from "@/config/site";
import { format, t } from "@/content/strings";
import { allGifts } from "@/data/gifts";
import { WEIGHTS } from "@/lib/matching";
import { INTERESTS } from "@/lib/types";

export const metadata: Metadata = {
  title: t.meta.aboutTitle,
  description: t.meta.aboutDescription,
  alternates: { canonical: "/about" },
};

const a = t.about;

const SECTIONS = [
  { id: "quiz", title: a.quizTitle },
  { id: "ranking", title: a.rankingTitle },
  { id: "rules", title: a.rulesTitle },
  { id: "ideas", title: a.sourceTitle },
  { id: "money", title: a.moneyTitle },
  { id: "privacy", title: a.privacyTitle },
];

function Section({ id, children }: { id: string; children: React.ReactNode }) {
  const title = SECTIONS.find((section) => section.id === id)?.title ?? "";
  return (
    <section aria-labelledby={`${id}-title`} id={id} className="scroll-mt-8">
      <h2 id={`${id}-title`} className={sectionTitle}>
        {title}
      </h2>
      <div className="mt-4 space-y-5 text-lg text-ink-soft">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  const rows = (Object.keys(WEIGHTS) as Array<keyof typeof WEIGHTS>).map((key) => ({
    key,
    label: a.rankingRows[key],
    points: WEIGHTS[key],
  }));
  const total = rows.reduce((sum, row) => sum + row.points, 0);

  return (
    <main id="main">
      <PageBand>
        <h1 className={pageTitle}>{a.title}</h1>
        <p className="mt-4 max-w-2xl text-lg sm:text-xl">{a.lead}</p>
      </PageBand>
      <div className={`${container} mt-10 grid gap-12 lg:mt-16 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-16`}>
        <div>
          <nav aria-label={a.onThisPage} className="lg:sticky lg:top-8">
            <h2 className="font-sans text-lg font-semibold">{a.onThisPage}</h2>
            <ol className="mt-2 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:text-primary hover:underline">
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <div className="max-w-3xl space-y-16">
          <Section id="quiz">
            <p>{a.quizBody}</p>
          </Section>

          <Section id="ranking">
            <p>{a.rankingBody}</p>
            <div>
              <table className="w-full text-start">
                <caption className="sr-only">{a.rankingTitle}</caption>
                <thead className="border-b-2 border-primary text-ink">
                  <tr>
                    <th scope="col" className="py-3 pe-4 text-start font-semibold">
                      {a.rankingColumnPart}
                    </th>
                    <th scope="col" className="py-3 ps-4 text-end font-semibold">
                      {a.rankingColumnPoints}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row, index) => (
                    <tr key={row.key}>
                      <td className="py-3.5 pe-4 text-ink">
                        {row.label}
                        {/* The points as a piece of ribbon, pulled to its length when the page opens. */}
                        <span className="mt-2 block h-3 bg-panel" aria-hidden="true">
                          <span
                            className="pulled swallowtail block h-full bg-primary"
                            style={{ width: `${(row.points / total) * 100}%`, "--i": index } as CSSProperties}
                          />
                        </span>
                      </td>
                      <td className="py-3.5 ps-4 text-end font-display text-3xl text-heading">{row.points}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t-2 border-primary">
                  <tr>
                    <th scope="row" className="py-3 pe-4 text-start font-semibold text-ink">
                      {a.rankingTotal}
                    </th>
                    <td className="py-3 ps-4 text-end font-display text-3xl text-heading">{total}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Section>

          <Section id="rules">
            <ul className="divide-y divide-line border-y border-line">
              {a.rules.map((rule) => (
                <li key={rule.title} className="py-5">
                  <h3 className="text-xl text-ink">{rule.title}</h3>
                  <p className="mt-1">
                    {format(rule.body, { minimum: siteConfig.results.minimumMatches, count: siteConfig.results.count })}
                  </p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="ideas">
            <p>{format(a.sourceBody, { count: allGifts.length, interests: INTERESTS.length })}</p>
          </Section>

          <Section id="money">
            <p className="border-s-4 border-primary bg-panel px-5 py-4 font-semibold text-ink">{t.footer.disclosure}</p>
            <p>{a.moneyBody}</p>
          </Section>

          <Section id="privacy">
            <p>{a.privacyBody}</p>
            <p>
              <Link href="/privacy" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
                {a.privacyLink}
              </Link>
            </p>
          </Section>

          <div className="flex flex-wrap items-center gap-4">
            <Link href="/quiz" className={buttonClass("primary", "lg")}>
              {t.home.cta}
              <Icon name="arrowRight" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
