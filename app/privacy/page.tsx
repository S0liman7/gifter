import type { Metadata } from "next";
import { ClearDataButton } from "@/components/privacy/ClearDataButton";
import { PageBand } from "@/components/layout/PageBand";
import { container, pageTitle, sectionTitle } from "@/components/ui/styles";
import { t } from "@/content/strings";

export const metadata: Metadata = {
  title: t.meta.privacyTitle,
  description: t.meta.privacyDescription,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const p = t.privacy;
  return (
    <main id="main">
      <PageBand>
        <h1 className={pageTitle}>{p.title}</h1>
        <p className="mt-4 max-w-2xl text-lg sm:text-xl">{p.lead}</p>
      </PageBand>
      <div className={container}>
        <dl className="mt-8 max-w-4xl divide-y divide-line sm:mt-12">
          {p.items.map((item) => (
            <div key={item.title} className="grid gap-1 py-6 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-8">
              <dt className="text-xl font-semibold text-ink">{item.title}</dt>
              <dd className="text-lg text-ink-soft">{item.body}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="clear-title" className="label-lg mt-10 max-w-4xl bg-panel p-7 sm:p-10">
          <h2 id="clear-title" className={sectionTitle}>
            {p.clearTitle}
          </h2>
          <p className="mt-3 mb-6 text-lg text-ink-soft">{p.clearBody}</p>
          <ClearDataButton />
        </section>
      </div>
    </main>
  );
}
