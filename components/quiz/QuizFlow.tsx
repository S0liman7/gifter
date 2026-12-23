"use client";

import { m } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { t } from "@/content/strings";
import { boxLook } from "@/lib/box";
import { answersUpTo } from "@/lib/box3d";
import { firstMissingStep, isAnswered, nextStep, parseStep, previousStep, skippedSteps } from "@/lib/flow";
import { OPTIONAL_STEPS, type QuizStep } from "@/lib/quiz";
import { resultsPath } from "@/lib/share";
import { scene } from "@/lib/scene";
import { readAnswersNow, useAnswers } from "@/lib/stores";
import { Icon } from "../art/Icon";
import { BoxCaption } from "../box/BoxCaption";
import { GiftBox } from "../box/GiftBox";
import { BoxAnchor } from "../scene/BoxAnchor";
import { buttonClass, container, pageTitle } from "../ui/styles";
import { Progress } from "./Progress";
import {
  AgeStep,
  BudgetStep,
  FollowUpStep,
  GenderStep,
  InterestsStep,
  OccasionStep,
  RelationshipStep,
  type StepProps,
} from "./steps";

const AUTO_ADVANCE_MS = 220;

export function QuizFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const step = parseStep(params.get("step"));
  const [answers, setAnswers] = useAnswers();
  const [direction, setDirection] = useState<1 | -1>(1);
  const [finishing, setFinishing] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Move focus to the question (also when arriving from the home page) so keyboard and
  // screen-reader users always land on what they need to answer next.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    if (window.scrollY > 80) window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [step],
  );

  // The box shows the answers up to this question, so Back takes the last change off again.
  useEffect(() => {
    scene.setStep(step);
  }, [step]);
  useEffect(() => () => scene.setStep(null), []);

  // Steps change in the browser only (Next.js keeps useSearchParams in sync with
  // history.pushState), so moving between questions never waits for the server.
  const go = useCallback((target: QuizStep, dir: 1 | -1) => {
    setDirection(dir);
    window.history.pushState(null, "", `/quiz?step=${target}`);
  }, []);

  const finish = useCallback(() => {
    const latest = readAnswersNow();
    const missing = firstMissingStep(latest);
    if (missing) {
      go(missing, -1);
      return;
    }
    setFinishing(true);
    // The box shakes twice while the results load; the results page opens it after that.
    scene.shake();
    router.push(resultsPath(latest));
  }, [go, router]);

  const next = useCallback(() => {
    const target = nextStep(step, readAnswersNow());
    if (target) go(target, 1);
    else finish();
  }, [step, go, finish]);

  const back = useCallback(() => {
    const target = previousStep(step, readAnswersNow());
    if (target) go(target, -1);
    else router.push("/");
  }, [step, go, router]);

  const picked = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(next, AUTO_ADVANCE_MS);
  }, [next]);

  const optional = OPTIONAL_STEPS.has(step);
  const answered = isAnswered(step, answers);
  const look = boxLook(answersUpTo(answers, step));
  const stepProps: StepProps = { answers, onChange: setAnswers, onPicked: picked };

  return (
    <main id="main" className={`${container} min-h-[calc(100dvh-4.5rem)] pb-32 lg:pb-8`}>
      {/* Phones: progress and a small box stay pinned to the top while the answers scroll. */}
      <div className="sticky top-0 z-20 -mx-4 bg-canvas px-4 pt-4 pb-3 sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:px-0 lg:pt-6 lg:pb-0">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <Progress step={step} skipped={skippedSteps(step, answers)} />
          </div>
          <BoxAnchor role="quiz" className="lit w-24 shrink-0 sm:w-32 lg:hidden">
            <GiftBox look={look} className="h-auto w-full" />
          </BoxAnchor>
        </div>
      </div>

      <div className="mt-3 grid gap-4 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,430px)] lg:gap-14">
        {/* The wrapping table: the box stands here and changes with every answer. */}
        <aside
          className="label-lg lit hidden bg-panel p-6 pt-8 lg:sticky lg:top-8 lg:order-2 lg:block lg:self-start"
          aria-label={t.box.label}
        >
          <BoxAnchor role="quiz">
            <GiftBox look={look} className="h-auto w-full" />
          </BoxAnchor>
          <div className="mt-5">
            <BoxCaption look={look} />
          </div>
        </aside>

        <div className="lg:order-1">
          <m.div
            key={step}
            initial={{ opacity: 0, x: 20 * direction }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24, ease: [0.2, 0.7, 0.3, 1] }}
          >
            <h1 ref={headingRef} tabIndex={-1} className={`outline-none ${pageTitle}`}>
              {t.quiz.steps[step].title}
            </h1>
            <p className="mt-3 text-lg text-ink-soft">
              {optional ? `${t.quiz.optional}. ` : ""}
              {t.quiz.steps[step].hint}
            </p>
            <div className="deal mt-7">
              <StepBody step={step} {...stepProps} onSubmitName={() => readAnswersNow().relationship && next()} />
            </div>
          </m.div>

          <nav
            aria-label="Quiz"
            className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-3 lg:static lg:mt-10 lg:border-0 lg:bg-transparent lg:p-0"
          >
            <div className="mx-auto flex max-w-6xl items-center gap-3">
              <button type="button" onClick={back} className={buttonClass("secondary", "md")}>
                <Icon name="arrowLeft" className="size-5" />
                {t.common.back}
              </button>
              <div className="ms-auto flex items-center gap-2">
                {optional && !answered ? (
                  <button type="button" onClick={next} className={buttonClass("ghost", "md")}>
                    {t.common.skip}
                  </button>
                ) : null}
                {answered ? (
                  <button type="button" onClick={next} disabled={finishing} className={buttonClass("primary", "md")}>
                    {finishing ? t.quiz.finishing : t.common.continue}
                    {finishing ? null : <Icon name="arrowRight" className="size-5" />}
                  </button>
                ) : null}
              </div>
            </div>
          </nav>
        </div>
      </div>
    </main>
  );
}

function StepBody({ step, onSubmitName, ...props }: StepProps & { step: QuizStep; onSubmitName: () => void }) {
  switch (step) {
    case "relationship":
      return <RelationshipStep {...props} onSubmitName={onSubmitName} />;
    case "gender":
      return <GenderStep {...props} />;
    case "age":
      return <AgeStep {...props} />;
    case "interests":
      return <InterestsStep {...props} />;
    case "followUp":
      return <FollowUpStep {...props} />;
    case "occasion":
      return <OccasionStep {...props} />;
    case "budget":
      return <BudgetStep {...props} />;
  }
}
