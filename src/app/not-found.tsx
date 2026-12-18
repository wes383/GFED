import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n";

export default async function NotFound() {
  const { t } = await getI18n();

  return (
    <div className="shell flex flex-col items-start py-24 sm:py-32">
      <p className="text-[11px] tracking-[0.18em] tabular-nums text-text-quaternary">
        404
      </p>
      <h1 className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-text">
        {t.common.notFound}
      </h1>
      <Button asChild size="sm" variant="outline" className="mt-6 h-10 sm:h-7">
        <Link href="/">{t.common.backHome}</Link>
      </Button>
    </div>
  );
}
