"use client";

import { useRouter } from "next/navigation";
import type { QuizStep } from "@/lib/quiz";
import { useAnswers } from "@/lib/stores";
import type { Answers } from "@/lib/types";
import { buttonClass } from "../ui/styles";

/** Carries the answers from an incomplete link into the quiz, then opens the first missing question. */
export function ContinueQuizButton({ answers, step, label }: { answers: Answers; step: QuizStep; label: string }) {
  const router = useRouter();
  const [session, setSession] = useAnswers();
  return (
    <button
      type="button"
      className={buttonClass("primary", "lg")}
      onClick={() => {
        setSession({ ...answers, name: session.relationship === answers.relationship ? session.name : undefined });
        router.push(`/quiz?step=${step}`);
      }}
    >
      {label}
    </button>
  );
}
