"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * Turns true once the element comes near (or into) the screen, and stays true.
 * `margin` starts earlier ("400px 0px") or later; `amount` is how much of it must be in view.
 */
export function useOnScreen<T extends Element>(margin = "0px", amount = 0): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || seen) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin, threshold: amount },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [seen, margin, amount]);

  return [ref, seen];
}
