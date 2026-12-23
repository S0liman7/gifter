"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { pruneSubInterests } from "@/lib/quiz";
import { useAnswers } from "@/lib/stores";
import type { Interest } from "@/lib/types";

/**
 * A link to the quiz that starts with this interest already picked. Other answers given
 * in this tab are kept; follow-ups for interests that are no longer picked are dropped.
 */
export function StartQuizLink({
  interest,
  className,
  style,
  children,
}: {
  interest: Interest;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const [answers, setAnswers] = useAnswers();
  return (
    <Link
      href="/quiz"
      onClick={() => setAnswers(pruneSubInterests({ ...answers, interests: [interest] }))}
      className={className}
      style={style}
    >
      {children}
    </Link>
  );
}
