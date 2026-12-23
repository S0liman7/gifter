"use client";

import { useEffect, useMemo, useState } from "react";
import { format, subInterestText, t } from "@/content/strings";
import { toggleInterest, toggleSubInterest } from "@/lib/answers";
import { boxLook } from "@/lib/box";
import { answersUpTo } from "@/lib/box3d";
import { MAX_INTERESTS, QUIZ_STEPS, subInterestIds, type QuizStep } from "@/lib/quiz";
import { REVEAL_FULL_MS, REVEAL_SHORT_MS } from "@/lib/reveal";
import { scene, useScene } from "@/lib/scene";
import {
  AGE_BANDS,
  BUDGETS,
  EMPTY_ANSWERS,
  GENDERS,
  INTERESTS,
  OCCASIONS,
  RELATIONSHIPS,
  type Answers,
} from "@/lib/types";
import { GiftBox } from "../box/GiftBox";
import { BoxAnchor } from "../scene/BoxAnchor";
import { buttonClass, container, pageTitle } from "../ui/styles";

const BUDGET = { triangles: 60000, calls: 80 };

const SAMPLE: Answers = {
  relationship: "friend",
  name: "Sara",
  gender: "female",
  age: "26-40",
  interests: ["animals", "music"],
  subInterests: ["animals:cat"],
  occasion: "birthday",
  budget: "50-100",
};

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)]!;
}

function randomAnswers(): Answers {
  const interests = [...INTERESTS].sort(() => Math.random() - 0.5).slice(0, 1 + Math.floor(Math.random() * 3));
  return {
    relationship: pick(RELATIONSHIPS),
    name: Math.random() > 0.5 ? pick(["Sara", "Omar", "Lina", "سارة", "محمد", "Grandpa Joe"]) : undefined,
    gender: pick(GENDERS),
    age: pick(AGE_BANDS),
    interests,
    subInterests: interests.map((interest) => pick(subInterestIds(interest))),
    occasion: pick(OCCASIONS),
    budget: pick(BUDGETS),
  };
}

const labelClass = "block font-semibold text-ink";
const selectClass = "mt-1 min-h-11 w-full border-b-2 border-line-strong bg-panel px-3 font-normal";

export function BoxLab() {
  const [answers, setAnswers] = useState<Answers>(SAMPLE);
  const [upTo, setUpTo] = useState<QuizStep | "all">("all");
  const [placement, setPlacement] = useState<"preview" | "dock">("preview");
  const mode = useScene((state) => state.mode);
  const reason = useScene((state) => state.reason);
  const stats = useScene((state) => state.stats);
  const hovering = useScene((state) => state.hover);

  useEffect(() => {
    scene.request();
    return () => {
      scene.setSource(null);
      scene.setStep(null);
      scene.setHover(false);
    };
  }, []);

  useEffect(() => scene.setSource(answers), [answers]);
  useEffect(() => scene.setStep(upTo === "all" ? null : upTo), [upTo]);

  const shown = useMemo(() => answersUpTo(answers, upTo === "all" ? undefined : upTo), [answers, upTo]);
  const look = boxLook(shown);

  const set = (patch: Partial<Answers>) => setAnswers((current) => ({ ...current, ...patch }));

  const open = (duration: number) => {
    setPlacement("dock");
    const plan = scene.planReveal();
    scene.startReveal({ ...plan, duration });
  };

  const within = stats ? stats.triangles < BUDGET.triangles && stats.calls < BUDGET.calls : null;

  return (
    <main id="main" className={`${container} py-8 sm:py-12`}>
      <h1 className={pageTitle}>{t.dev.title}</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">{t.dev.lead}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="lg:order-2">
          <section aria-label={t.dev.previewLabel} className="relative lg:sticky lg:top-6">
            <BoxAnchor
              role={placement === "preview" ? "dev" : "stage"}
              hover
              className="label-lg lit aspect-square w-full bg-panel"
            >
              <div className="flex h-full items-center justify-center p-10">
                <GiftBox look={look} className="h-auto w-full max-w-md" />
              </div>
            </BoxAnchor>
            <BoxAnchor
              role="dock"
              className="label-md lit absolute right-3 bottom-3 size-24 border-2 border-primary/40 bg-surface shadow-float"
            >
              <div className="p-2">
                <GiftBox look={look} mode="open" className="h-auto w-full" />
              </div>
            </BoxAnchor>
            <span className="absolute right-3 bottom-28 w-24 text-center text-xs font-semibold text-ink-soft">
              {t.dev.cornerLabel}
            </span>
          </section>

          <section aria-labelledby="stats" className="label-lg mt-6 border border-line bg-surface p-6">
            <h2 id="stats" className="text-2xl">
              {t.dev.stats}
            </h2>
            <p className="mt-1 text-sm">
              <span className="font-semibold">{t.dev.mode}:</span> {t.dev.modes[mode]}
              {reason ? <span className="block text-ink-soft">{t.dev.reasons[reason]}</span> : null}
            </p>
            {stats ? (
              <>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3">
                  {(
                    [
                      [t.dev.triangles, stats.triangles.toLocaleString()],
                      [t.dev.calls, stats.calls],
                      [t.dev.textures, stats.textures],
                      [t.dev.geometries, stats.geometries],
                      [t.dev.fps, stats.fps],
                      [t.dev.dpr, stats.dpr.toFixed(2)],
                    ] as const
                  ).map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-ink-soft">{label}</dt>
                      <dd className="font-semibold tabular-nums" data-stat={label}>
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-sm">
                  {format(t.dev.budget, { triangles: BUDGET.triangles.toLocaleString(), calls: BUDGET.calls })}{" "}
                  <strong className={within ? "text-primary" : "text-ink"} data-budget={within ? "ok" : "over"}>
                    {within ? t.dev.withinBudget : t.dev.overBudget}
                  </strong>
                </p>
              </>
            ) : null}
            <p className="mt-2 text-xs text-ink-soft">{t.dev.statsNote}</p>
          </section>
        </div>

        <div className="space-y-6 lg:order-1">
          <section aria-labelledby="moments" className="label-lg border border-line bg-surface p-6">
            <h2 id="moments" className="text-2xl">
              {t.dev.sceneTitle}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={buttonClass("secondary", "sm")}
                aria-pressed={hovering}
                onClick={() => scene.setHover(!hovering)}
              >
                {hovering ? t.dev.hoverOff : t.dev.hover}
              </button>
              <button type="button" className={buttonClass("secondary", "sm")} onClick={() => scene.shake()}>
                {t.dev.shake}
              </button>
              <button type="button" className={buttonClass("primary", "sm")} onClick={() => open(REVEAL_FULL_MS)}>
                {t.dev.revealFull}
              </button>
              <button type="button" className={buttonClass("secondary", "sm")} onClick={() => open(REVEAL_SHORT_MS)}>
                {t.dev.revealShort}
              </button>
              <button type="button" className={buttonClass("secondary", "sm")} onClick={() => scene.skipReveal()}>
                {t.dev.skip}
              </button>
              {placement === "preview" ? (
                <button type="button" className={buttonClass("secondary", "sm")} onClick={() => setPlacement("dock")}>
                  {t.dev.dock}
                </button>
              ) : (
                <button type="button" className={buttonClass("secondary", "sm")} onClick={() => setPlacement("preview")}>
                  {t.dev.preview}
                </button>
              )}
              <button type="button" className={buttonClass("secondary", "sm")} onClick={() => scene.pulseSaved()}>
                {t.dev.saved}
              </button>
            </div>
          </section>

          <section aria-labelledby="answers" className="label-lg border border-line bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="answers" className="text-2xl">
                {t.dev.answers}
              </h2>
              <div className="flex gap-2">
                <button type="button" className={buttonClass("secondary", "sm")} onClick={() => setAnswers(randomAnswers())}>
                  {t.dev.random}
                </button>
                <button type="button" className={buttonClass("ghost", "sm")} onClick={() => setAnswers(EMPTY_ANSWERS)}>
                  {t.dev.reset}
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                {t.dev.upTo}
                <select className={selectClass} value={upTo} onChange={(e) => setUpTo(e.target.value as QuizStep | "all")}>
                  <option value="all">{t.dev.allSteps}</option>
                  {QUIZ_STEPS.map((step) => (
                    <option key={step} value={step}>
                      {t.quiz.steps[step].title}
                    </option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                {t.quiz.steps.relationship.title}
                <select
                  className={selectClass}
                  value={answers.relationship ?? ""}
                  onChange={(e) => set({ relationship: (e.target.value || undefined) as Answers["relationship"] })}
                >
                  <option value="">{t.dev.none}</option>
                  {RELATIONSHIPS.map((value) => (
                    <option key={value} value={value}>
                      {t.options.relationships[value]}
                    </option>
                  ))}
                </select>
              </label>
              <div>
                <label className={labelClass} htmlFor="lab-name">
                  {t.dev.name}
                </label>
                <input
                  id="lab-name"
                  className={selectClass}
                  value={answers.name ?? ""}
                  maxLength={24}
                  onChange={(e) => set({ name: e.target.value || undefined })}
                />
                <button type="button" className={buttonClass("quiet", "sm", "px-0")} onClick={() => set({ name: "سارة" })}>
                  {t.dev.arabicName}
                </button>
              </div>
              <label className={labelClass}>
                {t.quiz.steps.gender.title}
                <select
                  className={selectClass}
                  value={answers.gender ?? ""}
                  onChange={(e) => set({ gender: (e.target.value || undefined) as Answers["gender"] })}
                >
                  <option value="">{t.dev.none}</option>
                  {GENDERS.map((value) => (
                    <option key={value} value={value}>
                      {t.options.genders[value]}
                    </option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                {t.quiz.steps.age.title}
                <select
                  className={selectClass}
                  value={answers.age ?? ""}
                  onChange={(e) => set({ age: (e.target.value || undefined) as Answers["age"] })}
                >
                  <option value="">{t.dev.none}</option>
                  {AGE_BANDS.map((value) => (
                    <option key={value} value={value}>
                      {t.options.ages[value]}
                    </option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                {t.quiz.steps.occasion.title}
                <select
                  className={selectClass}
                  value={answers.occasion ?? ""}
                  onChange={(e) => set({ occasion: (e.target.value || undefined) as Answers["occasion"] })}
                >
                  <option value="">{t.dev.none}</option>
                  {OCCASIONS.map((value) => (
                    <option key={value} value={value}>
                      {t.options.occasions[value]}
                    </option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                {t.quiz.steps.budget.title}
                <select
                  className={selectClass}
                  value={answers.budget ?? ""}
                  onChange={(e) => set({ budget: (e.target.value || undefined) as Answers["budget"] })}
                >
                  <option value="">{t.dev.none}</option>
                  {BUDGETS.map((value) => (
                    <option key={value} value={value}>
                      {t.options.budgets[value]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <fieldset className="mt-5">
              <legend className={labelClass}>{t.dev.interests}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {INTERESTS.map((interest) => {
                  const checked = answers.interests.includes(interest);
                  const full = !checked && answers.interests.length >= MAX_INTERESTS;
                  return (
                    <label
                      key={interest}
                      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 px-3 text-sm font-semibold ${
                        checked ? "border-primary bg-primary-soft" : "border-ink/15"
                      } ${full ? "opacity-50" : ""}`}
                    >
                      <input
                        type="checkbox"
                        className="size-4 accent-primary"
                        checked={checked}
                        disabled={full}
                        onChange={() => setAnswers((current) => toggleInterest(current, interest))}
                      />
                      {t.options.interests[interest]}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {answers.interests.length ? (
              <fieldset className="mt-5">
                <legend className={labelClass}>{t.dev.followUps}</legend>
                <div className="mt-2 space-y-3">
                  {answers.interests.map((interest) => (
                    <div key={interest}>
                      <p className="text-sm font-semibold text-ink-soft">{t.options.interests[interest]}</p>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {subInterestIds(interest).map((id) => {
                          const checked = answers.subInterests.includes(id);
                          return (
                            <label
                              key={id}
                              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 px-3 text-sm font-semibold ${
                                checked ? "border-primary bg-primary-soft" : "border-ink/15"
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="size-4 accent-primary"
                                checked={checked}
                                onChange={() => setAnswers((current) => toggleSubInterest(current, id))}
                              />
                              {subInterestText(id).label}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </fieldset>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}
