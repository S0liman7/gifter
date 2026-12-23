"use client";

import { useId, useRef, useState } from "react";
import { t } from "@/content/strings";
import { cardMessage, TONES, type Tone } from "@/lib/greetings";
import type { Answers } from "@/lib/types";
import { Icon } from "../art/Icon";
import { useToast } from "../providers/ToastProvider";
import { buttonClass } from "../ui/styles";

/**
 * A card message from templates: their name (from this device only), the occasion and a
 * tone. The text can be changed before copying.
 */
export function CardMessage({ answers }: { answers: Answers }) {
  const toast = useToast();
  const fieldId = useId();
  const [tone, setTone] = useState<Tone>("warm");
  const [variant, setVariant] = useState(0);
  const [edited, setEdited] = useState<string | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  const generated = cardMessage({ occasion: answers.occasion, tone, variant, name: answers.name });
  const text = edited ?? generated;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.show(t.message.copied);
    } catch {
      field.current?.select();
      toast.show(t.common.copyFailed);
    }
  };

  return (
    <section aria-labelledby="card-message-heading" className="label-lg flex flex-col border border-line bg-surface p-6 sm:p-9">
      <h2 id="card-message-heading" className="text-[1.75rem] leading-tight sm:text-4xl">
        {t.message.title}
      </h2>
      <p className="mt-2 text-ink-soft">{t.message.lead}</p>

      <fieldset className="mt-5">
        <legend className="mb-2 font-semibold">{t.message.toneLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {TONES.map((option) => (
            <label
              key={option}
              className="label-sm relative inline-flex min-h-11 cursor-pointer items-center border-2 border-line px-4 font-medium transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-on-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name={`${fieldId}-tone`}
                value={option}
                checked={tone === option}
                onChange={() => {
                  setTone(option);
                  setVariant(0);
                  setEdited(null);
                }}
                className="sr-only"
              />
              {t.message.tones[option]}
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor={fieldId} className="mt-5 font-semibold">
        {t.message.fieldLabel}
      </label>
      <textarea
        id={fieldId}
        ref={field}
        value={text}
        onChange={(event) => setEdited(event.target.value)}
        rows={4}
        maxLength={600}
        dir="auto"
        className="mt-2 w-full resize-y border-b-2 border-line-strong bg-panel p-5 text-lg leading-relaxed focus-visible:border-primary"
      />
      {answers.name ? <p className="mt-2 text-sm text-ink-soft">{t.message.nameNote}</p> : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={copy} className={buttonClass("primary", "md")}>
          <Icon name="copy" className="size-4" />
          {t.message.copy}
        </button>
        <button
          type="button"
          onClick={() => {
            setVariant((value) => value + 1);
            setEdited(null);
          }}
          className={buttonClass("ghost", "md")}
        >
          <Icon name="refresh" className="size-4" />
          {t.message.another}
        </button>
      </div>
    </section>
  );
}
