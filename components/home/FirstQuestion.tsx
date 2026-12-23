"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { readAnswersNow, useAnswers } from "@/lib/stores";
import { RelationshipStep } from "../quiz/steps";

/** Question 1 right on the home page: picking an answer continues to question 2. */
export function FirstQuestion() {
  const router = useRouter();
  const [answers, setAnswers] = useAnswers();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    router.prefetch("/quiz?step=gender");
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [router]);

  const continueQuiz = useCallback(() => router.push("/quiz?step=gender"), [router]);

  return (
    <RelationshipStep
      answers={answers}
      onChange={setAnswers}
      onPicked={() => {
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(continueQuiz, 260);
      }}
      onSubmitName={() => {
        if (readAnswersNow().relationship) continueQuiz();
      }}
    />
  );
}
