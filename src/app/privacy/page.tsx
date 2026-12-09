import type { Metadata } from "next";
import LegalArticle from "@/components/LegalArticle";
import { getLocale } from "@/lib/i18n";
import { getLegal } from "@/lib/legal";

export async function generateMetadata(): Promise<Metadata> {
  const doc = getLegal(await getLocale()).privacy;
  return { title: doc.title };
}

export default async function PrivacyPage() {
  const doc = getLegal(await getLocale()).privacy;
  return <LegalArticle doc={doc} />;
}
