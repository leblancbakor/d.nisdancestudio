import type { Metadata } from "next";
import { LegalPage } from "@/components/ui/LegalPage";
import { getLegalPage } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getLegalPage("privacyPage", "Privacy")).seo, "/privacy");
}

export default async function Page() {
  const p = await getLegalPage("privacyPage", "Privacy");
  return <LegalPage title={p.header.title} script={p.header.script} intro={p.header.intro} updated={p.updated} sections={p.sections} />;
}
