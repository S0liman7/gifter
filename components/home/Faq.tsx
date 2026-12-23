import { t } from "@/content/strings";
import { Icon } from "../art/Icon";

/** Questions and answers, with FAQ structured data for search engines. */
export function Faq() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return (
    <>
      <div className="faq border-t border-line">
        {t.faq.items.map((item) => (
          <details key={item.q} className="group border-b border-line">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-xl font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">
              {item.q}
              <Icon
                name="plus"
                className="size-6 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45"
              />
            </summary>
            <p className="max-w-3xl pe-10 pb-6 text-lg text-ink-soft">{item.a}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        // Static text from content/strings.ts; "<" is escaped so it can't close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
