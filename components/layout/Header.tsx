import Link from "next/link";
import { siteConfig } from "@/config/site";
import { t } from "@/content/strings";
import { container } from "../ui/styles";
import { LogoMark } from "./Logo";
import { NavLink } from "./NavLink";
import { PaperPicker } from "./PaperPicker";
import { SavedLink } from "./SavedLink";

const navLink = "ribbon-link hidden min-h-11 items-center px-3 font-medium text-on-paper sm:flex";

/** The top edge of the wrapping paper: on the home page it runs straight on into the hero. */
export function Header() {
  return (
    <header className="paper-band relative z-10">
      <div className={`${container} flex h-18 items-center justify-between gap-4`}>
        <Link href="/" aria-label={t.nav.home} className="-mx-1 flex min-h-11 items-center gap-2.5 px-1 font-display text-[1.7rem] text-foil">
          <LogoMark className="size-9" />
          <span>{siteConfig.name}</span>
        </Link>
        <nav aria-label={t.nav.main} className="flex items-center gap-1 sm:gap-3">
          <NavLink href="/collections" className={navLink}>
            {t.nav.collections}
          </NavLink>
          <NavLink href="/about" className={navLink}>
            {t.nav.about}
          </NavLink>
          {siteConfig.paperPicker ? <PaperPicker /> : null}
          <SavedLink />
        </nav>
      </div>
    </header>
  );
}
