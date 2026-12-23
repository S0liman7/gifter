"use client";

import { useId, useState } from "react";
import { siteConfig } from "@/config/site";
import { format, t } from "@/content/strings";
import { birthdayIcs, isValidBirthday } from "@/lib/ics";
import type { Answers } from "@/lib/types";
import { Icon } from "../art/Icon";
import { useToast } from "../providers/ToastProvider";
import { buttonClass } from "../ui/styles";

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1);
const selectClass =
  "min-h-12 w-full border-b-2 border-line-strong bg-panel px-3 text-lg focus-visible:border-primary aria-invalid:border-error";

/** A yearly birthday reminder as an .ics file, made on this device and downloaded. */
export function BirthdayReminder({ answers }: { answers: Answers }) {
  const toast = useToast();
  const id = useId();
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [error, setError] = useState<string | null>(null);

  const title = answers.name
    ? format(t.reminder.eventName, { name: answers.name })
    : answers.relationship
      ? format(t.reminder.eventRelationship, { relationship: t.options.relationshipNouns[answers.relationship] })
      : t.reminder.eventDefault;

  const download = () => {
    const m = Number(month);
    const d = Number(day);
    if (!month || !day) {
      setError(t.reminder.pick);
      return;
    }
    if (!isValidBirthday(m, d)) {
      setError(t.reminder.invalid);
      return;
    }
    setError(null);
    const ics = birthdayIcs({
      title,
      description: format(t.reminder.eventDescription, { site: siteConfig.url }),
      month: m,
      day: d,
    });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = t.reminder.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.show(t.reminder.downloaded);
  };

  return (
    <section aria-labelledby="reminder-heading" className="label-lg flex flex-col border border-line bg-surface p-6 sm:p-9">
      <h2 id="reminder-heading" className="text-[1.75rem] leading-tight sm:text-4xl">
        {t.reminder.title}
      </h2>
      <p className="mt-2 text-ink-soft">{t.reminder.lead}</p>
      <p className="mt-5 text-xl font-semibold">{title}</p>

      <div className="mt-4 grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-3">
        <div>
          <label htmlFor={`${id}-month`} className="font-semibold">
            {t.reminder.month}
          </label>
          <select
            id={`${id}-month`}
            value={month}
            onChange={(event) => {
              setMonth(event.target.value);
              setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`${selectClass} mt-1`}
          >
            <option value="">{t.reminder.month}</option>
            {t.reminder.months.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-day`} className="font-semibold">
            {t.reminder.day}
          </label>
          <select
            id={`${id}-day`}
            value={day}
            onChange={(event) => {
              setDay(event.target.value);
              setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`${selectClass} mt-1`}
          >
            <option value="">{t.reminder.day}</option>
            {DAYS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p id={`${id}-error`} role="alert" className="mt-2 min-h-6 font-semibold text-error">
        {error}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" onClick={download} className={buttonClass("primary", "md")}>
          <Icon name="calendar" className="size-4" />
          {t.reminder.download}
        </button>
      </div>
      <p className="mt-3 text-sm text-ink-soft">{t.reminder.privacy}</p>
    </section>
  );
}
