import Link from "next/link";
import { siteConfig } from "@/config/site";
import { format, t } from "@/content/strings";
import { container } from "../ui/styles";
import { LogoMark } from "./Logo";

const LINKS = [
  { href: "/quiz", label: t.nav.findGift },
  { href: "/collections", label: t.nav.collections },
  { href: "/saved", label: t.nav.savedGifts },
  { href: "/about", label: t.nav.about },
  { href: "/privacy", label: t.nav.privacy },
];

export function Footer() {
  return (
    <footer className="paper-band mt-20">
      <div className={`${container} grid gap-10 pt-14 pb-10 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,1fr)]`}>
        <div className="space-y-4">
          <p className="flex items-center gap-2.5 font-display text-3xl text-foil">
            <LogoMark className="size-10" />
            {siteConfig.name}
          </p>
          <p className="max-w-xs text-lg text-on-paper/85">{siteConfig.tagline}</p>
        </div>

        <nav aria-label={t.nav.footer}>
          <h2 className="font-sans text-base font-semibold">{t.footer.explore}</h2>
          <ul className="mt-1.5">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-2">
          <h2 className="font-sans text-base font-semibold">{t.footer.goodToKnow}</h2>
          <p>{t.footer.disclosure}</p>
          <p className="text-on-paper/85">{t.footer.note}</p>
        </div>
      </div>
      <div className={container}>
        <p className="border-t border-foil/25 py-6 text-sm text-on-paper/85">
          {format(t.footer.rights, { year: new Date().getFullYear(), site: siteConfig.name })}
        </p>
      </div>
    </footer>
  );
}
