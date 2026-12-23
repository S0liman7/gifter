/** Shared class names, so buttons, headings and links look the same everywhere. */

type ButtonVariant = "primary" | "secondary" | "ghost" | "quiet" | "foil" | "foilLine";
type ButtonSize = "md" | "lg" | "sm";

// `btn` lets the icon in a button move a little on hover (motion.css).
const base =
  "btn inline-flex items-center justify-center gap-2 label-sm font-semibold transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 select-none";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-strong",
  secondary: "border-2 border-primary/40 bg-surface text-primary hover:border-primary",
  ghost: "text-primary hover:bg-primary-soft",
  quiet: "text-primary underline-offset-4 hover:underline",
  /** The main button on wrapping-paper bands: emerald on evergreen, white on blue, gold on black. */
  foil: "glint bg-stamp text-paper hover:bg-stamp-strong",
  foilLine: "border-2 border-foil/50 text-foil hover:border-foil",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-11 px-4 text-sm",
  md: "min-h-12 px-5 text-base",
  lg: "min-h-14 px-8 text-lg",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra = ""): string {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}

/** A round button with only an icon in it (closing a dialog). */
export const iconButton =
  "-me-2 grid size-11 shrink-0 place-items-center rounded-full text-primary transition-colors duration-200 hover:bg-primary-soft";

export const container = "mx-auto w-full max-w-6xl px-4 sm:px-6";

/** Heading sizes (the font and color come from globals.css). */
export const pageTitle = "text-[2.4rem] leading-[1.06] sm:text-6xl sm:leading-[1.04]";
export const sectionTitle = "text-[1.85rem] leading-[1.14] sm:text-[2.6rem]";

/** A text link with an arrow, at the end of a section or card. */
export const arrowLink = "btn inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline";
