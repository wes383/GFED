import Image from "next/image";
import { fill, formatVotes } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { MdblistMedia } from "@/lib/mdblist";
import type { Locale } from "@/lib/prefs";
import { buildRatingRows } from "@/lib/ratings";
import SectionHeading from "./SectionHeading";

interface Props {
  media: MdblistMedia | null;
  locale: Locale;
  t: Dictionary;
  /** The lookup itself failed or is out of budget, rather than finding nothing. */
  unavailable?: boolean;
}

export default function RatingPanel({ media, locale, t, unavailable }: Props) {
  const rows = media ? buildRatingRows(media.ratings, locale) : [];
  const countTemplates = {
    votes: { one: t.movie.votesOne, many: t.movie.votes },
    reviews: { one: t.movie.reviewsOne, many: t.movie.reviews },
    ratings: { one: t.movie.ratingCountOne, many: t.movie.ratingCount },
  };

  return (
    <section>
      <SectionHeading>{t.movie.ratings}</SectionHeading>

      {rows.length === 0 ? (
        <p className="py-4 text-ui text-text-tertiary">
          {unavailable ? t.movie.ratingsUnavailable : t.movie.noRatings}
        </p>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-5">
          {rows.map((row) => {
            const countLabel =
              row.votes == null
                ? null
                : fill(
                    row.votes === 1
                      ? countTemplates[row.count].one
                      : countTemplates[row.count].many,
                    { n: formatVotes(row.votes, locale) },
                  );

            return (
              <li key={row.key} className="flex items-center gap-2">
                <span className="sr-only">{row.label}</span>

                <Image
                  src={row.icon}
                  alt=""
                  width={28}
                  height={28}
                  unoptimized
                  className="size-7 shrink-0 object-contain"
                />

                <div className="min-w-0">
                  <p className="flex items-baseline gap-0.5">
                    <span className="text-[20px] leading-none font-semibold tabular-nums text-text">
                      {row.value}
                    </span>
                    <span className="text-[11px] tabular-nums text-text-quaternary">
                      {row.suffix}
                    </span>
                  </p>

                  {countLabel && (
                    <p className="mt-1 text-[11px] tabular-nums text-text-tertiary">
                      {countLabel}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
