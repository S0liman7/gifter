import { cssWrap } from "@/lib/look";

/**
 * The punched hole of the question-1 tag and its string: a small loop on phones, and on wide
 * screens long enough to tie the tag to the gift above it (the box is drawn over the top end).
 * It is drawn when the page opens (motion.css). Decoration only. The string color shows on the
 * paper band and on the tag, in every look.
 */
export function TagString() {
  const string = { fill: "none", stroke: cssWrap("mid"), strokeWidth: 3, strokeLinecap: "round" as const };
  return (
    <span aria-hidden="true" className="pointer-events-none absolute end-6 top-6 block size-8 sm:end-10 sm:top-8 sm:size-9">
      <span className="absolute inset-0 rounded-full border-[5px] border-primary-soft bg-paper" />
      <svg viewBox="0 0 60 80" focusable="false" className="string-drawn absolute end-1/2 bottom-1/2 h-20 w-15 translate-x-[14%] overflow-visible lg:hidden rtl:translate-x-[-14%] rtl:-scale-x-100" {...string}>
        <path pathLength={1} d="M52 79C58 52 44 40 26 28 8 16 2 2 14 1 28 0 30 18 34 34c4 18 14 26 18 45" />
      </svg>
      <svg viewBox="0 0 120 190" focusable="false" className="string-drawn absolute end-1/2 bottom-1/2 hidden h-52 w-32 translate-x-[12%] overflow-visible lg:block rtl:translate-x-[-12%] rtl:-scale-x-100" {...string}>
        <path pathLength={1} d="M106 188C118 130 96 112 66 92 34 70 10 58 14 6" />
        <path pathLength={1} d="M106 188c-8-52-26-60-48-82C32 80 22 50 26 4" />
      </svg>
    </span>
  );
}
