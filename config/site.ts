/**
 * Everything you need to rename or restyle Gifter lives in this one file.
 *
 * - name / tagline / description: used in the header, page titles and social previews
 * - LOOK: the colors the whole site wears: "green" (mint and evergreen), "blue" (blue and white)
 *   or "gold" (black and gold)
 * - LOOKS: the three palettes; Tailwind classes such as `bg-primary` or `text-ink` read these values
 * - paperPicker: whether visitors can change the colors themselves, with the button in the header
 * - amazon: the store your links point to and your Associates tracking tag
 *
 * UI text lives in `content/strings.ts`.
 */

export type Locale = "en";
export type TextDirection = "ltr" | "rtl";
export type LookName = "green" | "blue" | "gold";

/**
 * Change this one word to restyle the whole site, 3D gift box included.
 * To see another look without changing anything, add ?look=gold (or blue, or green) to any address.
 */
const LOOK: LookName = "green";

/**
 * Page colors. The idea is wrapping paper printed with one ink: `paper` is the big color of the
 * header, the top of the home page and the footer, and `foil` is what is printed on it.
 * Keep text at 4.5:1 or more on every surface it sits on (tests/looks.test.ts checks this).
 */
export type SiteColors = {
  /** Page background */
  background: string;
  /** Cards, inputs and dialogs */
  surface: string;
  /** Soft bands and notices */
  panel: string;
  /** The lit spot behind the gift box, so white and black boxes both stand out */
  glow: string;
  /** Main text */
  ink: string;
  /** Secondary text */
  inkSoft: string;
  /** Big headings */
  heading: string;
  /** Hairlines and quiet borders */
  line: string;
  /** Borders of inputs and controls (3:1 against surface) */
  lineStrong: string;
  /** Buttons, links and selected states */
  primary: string;
  /** Hover and pressed state of primary */
  primaryStrong: string;
  /** Text on primary */
  onPrimary: string;
  /** Selected backgrounds and "Why it fits" chips (their text is primary) */
  primarySoft: string;
  /** Focus ring, icons and small accent text */
  accent: string;
  /** Highlight badge ("Best match") */
  badge: string;
  /** Text on the badge */
  onBadge: string;
  /** Wrapping-paper bands: header, hero, closing band and footer */
  paper: string;
  /** The pattern printed on those bands, close to the paper so text stays readable over it */
  paperMotif: string;
  /** Text on the bands */
  onPaper: string;
  /** Headings, outlines and small icons on the bands */
  foil: string;
  /** The main button on the bands ("Find a gift"); its text is `paper` */
  stamp: string;
  /** Hover state of that button */
  stampStrong: string;
  /** Error messages */
  error: string;
};

/**
 * Gift-box colors, from lightest to darkest plus one metal. Papers, ribbons, tags, confetti and
 * the drawings on gift cards are all mixed from these seven (the recipe is in lib/theme.ts).
 */
export type WrapColors = {
  pale: string;
  tint: string;
  mid: string;
  vivid: string;
  deep: string;
  dark: string;
  metal: string;
};

export type Look = {
  scheme: "light" | "dark";
  /** An evergreen sprig with white berries tucked under every bow. */
  sprig: boolean;
  colors: SiteColors;
  wrap: WrapColors;
};

export const LOOKS: Record<LookName, Look> = {
  /**
   * Mint and evergreen, from the four-color palette Mint Whisper #D1F2EB, Emerald Green #50C878,
   * Forest Teal #0B6E4F and Dark Evergreen #013220: mint print on evergreen paper, emerald for the
   * one button that matters. Everything else here is a tint or shade that sits between those four.
   */
  green: {
    scheme: "light",
    sprig: true,
    colors: {
      background: "#FFFFFF",
      surface: "#FFFFFF",
      panel: "#D1F2EB",
      glow: "#A5E3CE",
      ink: "#013220",
      inkSoft: "#2B5B49",
      heading: "#0B6E4F",
      line: "#B4E2D5",
      lineStrong: "#4A8D75",
      primary: "#0B6E4F",
      primaryStrong: "#013220",
      onPrimary: "#FFFFFF",
      primarySoft: "#DDF6F0",
      accent: "#0B6E4F",
      badge: "#50C878",
      onBadge: "#013220",
      paper: "#013220",
      paperMotif: "#0A4A34",
      onPaper: "#EAF9F4",
      foil: "#D1F2EB",
      stamp: "#50C878",
      stampStrong: "#D1F2EB",
      error: "#A81339",
    },
    wrap: {
      pale: "#F6FDFB",
      tint: "#D1F2EB",
      mid: "#50C878",
      vivid: "#23A562",
      deep: "#0B6E4F",
      dark: "#013220",
      metal: "#8DB9A7",
    },
  },
  /** Blue and white: royal-blue ink on white paper, and white ink on royal-blue paper. */
  blue: {
    scheme: "light",
    sprig: false,
    colors: {
      background: "#FFFFFF",
      surface: "#FFFFFF",
      panel: "#EDF2FF",
      glow: "#D3E0FF",
      ink: "#0B1B5E",
      inkSoft: "#46558F",
      heading: "#1235C4",
      line: "#CFDAFB",
      lineStrong: "#7385C6",
      primary: "#1235C4",
      primaryStrong: "#0C2799",
      onPrimary: "#FFFFFF",
      primarySoft: "#E6EDFF",
      accent: "#2450E0",
      badge: "#BFD1FF",
      onBadge: "#0B1B5E",
      paper: "#1235C4",
      paperMotif: "#3052DB",
      onPaper: "#FFFFFF",
      foil: "#FFFFFF",
      stamp: "#FFFFFF",
      stampStrong: "#BFD1FF",
      error: "#B3123F",
    },
    wrap: {
      pale: "#FFFFFF",
      tint: "#DCE6FF",
      mid: "#9DB9FF",
      vivid: "#3D6BF2",
      deep: "#1235C4",
      dark: "#0B1B5E",
      metal: "#8C9BC9",
    },
  },
  /** Black and gold: gold foil on black paper, with ivory for reading. */
  gold: {
    scheme: "dark",
    sprig: false,
    colors: {
      background: "#0C0B09",
      surface: "#171310",
      panel: "#201A14",
      glow: "#4E3D1C",
      ink: "#F6EFDF",
      inkSoft: "#C6BB9C",
      heading: "#DDB95F",
      line: "#3F3526",
      lineStrong: "#8C7A4B",
      primary: "#D9B45B",
      primaryStrong: "#EBCB7C",
      onPrimary: "#14110A",
      primarySoft: "#2E2417",
      accent: "#E6C674",
      badge: "#F0DDAA",
      onBadge: "#14110A",
      paper: "#0C0B09",
      paperMotif: "#2B2318",
      onPaper: "#F6EFDF",
      foil: "#DDB95F",
      stamp: "#DDB95F",
      stampStrong: "#F0DDAA",
      error: "#FFA48F",
    },
    wrap: {
      pale: "#FBF5E6",
      tint: "#EEDDB0",
      mid: "#DDB95F",
      vivid: "#C4962E",
      deep: "#4F3C16",
      dark: "#14110B",
      metal: "#B4713C",
    },
  },
};

export const siteConfig = {
  name: "Gifter",
  tagline: "Answer seven quick questions. Get gift ideas they’ll actually love.",
  description:
    "Find the perfect gift for a friend in about a minute. Answer a few quick questions, get a ranked list of gift ideas and open each one on Amazon.",

  /** Public address of the site. Set NEXT_PUBLIC_SITE_URL in production. */
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  /** Language and direction of the interface. Add "ar" + "rtl" once Arabic strings exist. */
  locale: "en" as Locale,
  direction: "ltr" as TextDirection,

  look: LOOK as LookName,
  /** The palette of the chosen look (icons, social preview, app colors). */
  colors: LOOKS[LOOK].colors,
  /** Shows the "Change the paper" button in the header, so visitors can pick one of the three looks. */
  paperPicker: true as boolean,

  amazon: {
    /** Amazon storefront host, without https:// */
    store: "www.amazon.com",
    /** Your Amazon Associates tracking tag. Leave empty ("") to send links without a tag. */
    tag: "yourtag-20",
  },

  results: {
    /** How many ideas to show: 1 best match + the grid */
    count: 12,
    /** Fewer interest matches than this widens the budget by one step */
    minimumMatches: 6,
  },
} as const;

export type ColorName = keyof SiteColors;
export type WrapName = keyof WrapColors;
