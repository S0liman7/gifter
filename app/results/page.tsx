import type { Metadata } from "next";
import Link from "next/link";
import { ContinueQuizButton } from "@/components/results/ContinueQuizButton";
import { ResultsView } from "@/components/results/ResultsView";
import { buttonClass, container, pageTitle } from "@/components/ui/styles";
import { format, t } from "@/content/strings";
import { firstMissingStep } from "@/lib/flow";
import { isLiveProductsEnabled } from "@/lib/providers";
import { answersFromSearchParams, answersToSearchParams, resultsPath } from "@/lib/share";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { answers } = answersFromSearchParams(await searchParams);
  const interest = answers.interests[0];
  const title =
    answers.relationship && interest
      ? format(t.meta.resultsTitleFor, {
          relationship: t.options.relationshipNouns[answers.relationship],
          interest: t.options.interests[interest].toLowerCase(),
        })
      : t.meta.resultsTitle;
  return {
    title,
    // One canonical URL per set of answers (fixed parameter order, never a name).
    alternates: { canonical: resultsPath(answers) },
  };
}

export default async function ResultsPage({ searchParams }: { searchParams: SearchParams }) {
  const { answers, hadInvalid } = answersFromSearchParams(await searchParams);
  const missing = firstMissingStep(answers);

  if (missing) {
    const nothing = !answers.relationship && !answers.age && !answers.budget;
    const title = hadInvalid || nothing ? t.results.invalidTitle : t.results.missingTitle;
    const body = hadInvalid || nothing ? t.results.invalidBody : t.results.missingBody;
    return (
      <main id="main" className={`${container} py-16 sm:py-24`}>
        <div className="mx-auto max-w-3xl text-center">
          <h1 className={pageTitle}>{title}</h1>
          <p className="mt-4 text-lg text-ink-soft">{body}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {nothing ? (
              <Link href="/quiz" className={buttonClass("primary", "lg")}>
                {t.common.startQuiz}
              </Link>
            ) : (
              <ContinueQuizButton answers={answers} step={missing} label={t.results.missingCta} />
            )}
            <Link href="/" className={buttonClass("secondary", "lg")}>
              {t.common.goHome}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <ResultsView key={answersToSearchParams(answers).toString()} initialAnswers={answers} live={isLiveProductsEnabled()} />;
}
