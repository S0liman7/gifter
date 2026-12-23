"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Renders its children only once they come near the screen (600px ahead), so tools far down
 * a long page are not part of the first load on slow phones. The reserved height keeps the
 * scrollbar steady until then; the content appears before it scrolls into view.
 */
export function NearScreen({ children, reserve, className }: { children: ReactNode; reserve: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || near) return;
    if (typeof IntersectionObserver === "undefined") {
      const timer = setTimeout(() => setNear(true), 0);
      return () => clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [near]);

  return (
    <div ref={ref} className={className} style={near ? undefined : { minHeight: reserve }}>
      {near ? children : null}
    </div>
  );
}
