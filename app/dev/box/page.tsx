import type { Metadata } from "next";
import { BoxLab } from "@/components/dev/BoxLab";
import { t } from "@/content/strings";

export const metadata: Metadata = {
  title: t.dev.metaTitle,
  robots: { index: false, follow: false },
};

/** Every state of the 3D gift box on one page, with controls. Not linked from the site. */
export default function BoxLabPage() {
  return <BoxLab />;
}
