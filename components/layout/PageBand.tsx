import type { ReactNode } from "react";
import { PaperSheet } from "../art/PaperSheet";
import { container } from "../ui/styles";

/** The band of wrapping paper under the header that carries a page's title. */
export function PageBand({ children, className = "pt-6 pb-10 sm:pt-12 sm:pb-16" }: { children: ReactNode; className?: string }) {
  return (
    <div className="paper-band relative isolate overflow-hidden">
      <PaperSheet id="band-paper" print className="[mask-image:linear-gradient(to_bottom,transparent,black_7rem)]" />
      <div className={`${container} ${className}`}>{children}</div>
    </div>
  );
}
