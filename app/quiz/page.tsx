import type { Metadata } from "next";
import { QuizFlow } from "@/components/quiz/QuizFlow";
import { t } from "@/content/strings";

export const metadata: Metadata = {
  title: t.meta.quizTitle,
  alternates: { canonical: "/quiz" },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function QuizPage({ searchParams }: Props) {
  // Reading the query renders this page per request, so the HTML already holds the real
  // question for ?step= and it paints before any JavaScript runs (no loading skeleton).
  await searchParams;
  return <QuizFlow />;
}
