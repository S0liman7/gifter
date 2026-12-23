"use client";

import { useState } from "react";
import { siteConfig } from "@/config/site";
import { t } from "@/content/strings";
import { pickLook } from "@/lib/look";
import { forgetEverything, useAnswers, useSavedGifts } from "@/lib/stores";
import { EMPTY_ANSWERS } from "@/lib/types";
import { Icon } from "../art/Icon";
import { buttonClass } from "../ui/styles";

/** Removes saved gifts, quiz answers, picked colors and every other note Gifter keeps in this browser. */
export function ClearDataButton() {
  const { clear } = useSavedGifts();
  const [, setAnswers] = useAnswers();
  const [done, setDone] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          clear();
          setAnswers(EMPTY_ANSWERS);
          pickLook(siteConfig.look);
          forgetEverything();
          setDone(true);
        }}
        className={buttonClass("secondary", "md")}
      >
        <Icon name="trash" className="size-5" />
        {t.privacy.clearButton}
      </button>
      <p role="status" className="mt-3 min-h-6 font-semibold text-ink">
        {done ? t.privacy.cleared : ""}
      </p>
    </div>
  );
}
