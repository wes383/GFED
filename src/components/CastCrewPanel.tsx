import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { CREW_JOB_ORDER, JOB_RANK, jobLabel } from "@/lib/jobs";
import type { Locale } from "@/lib/prefs";
import { profileUrl, type TmdbMovieDetail } from "@/lib/tmdb";
import PersonAvatar from "./PersonAvatar";
import SectionHeading from "./SectionHeading";

interface Props {
  cast: TmdbMovieDetail["credits"]["cast"];
  crew: TmdbMovieDetail["credits"]["crew"];
  locale: Locale;
  t: Dictionary;
}

const MAX_CAST = 10;
const MAX_CREW = 8;

const rowClass =
  "group flex items-center gap-3 rounded-md py-0.5 outline-none focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2";

export default function CastCrewPanel({ cast, crew, locale, t }: Props) {
  const crewPeople = new Map<
    number,
    {
      id: number;
      name: string;
      profile_path: string | null;
      jobs: Set<string>;
    }
  >();

  for (const member of crew) {
    if (!CREW_JOB_ORDER.includes(member.job)) continue;

    const person = crewPeople.get(member.id) ?? {
      id: member.id,
      name: member.name,
      profile_path: member.profile_path,
      jobs: new Set<string>(),
    };
    person.jobs.add(member.job);
    if (!person.profile_path && member.profile_path) {
      person.profile_path = member.profile_path;
    }
    crewPeople.set(member.id, person);
  }

  const crewList = [...crewPeople.values()]
    .map((person) => ({
      ...person,
      jobs: [...person.jobs].sort(
        (a, b) => (JOB_RANK[a] ?? 99) - (JOB_RANK[b] ?? 99),
      ),
    }))
    .sort(
      (a, b) =>
        (JOB_RANK[a.jobs[0]] ?? 99) - (JOB_RANK[b.jobs[0]] ?? 99) ||
        a.name.localeCompare(b.name),
    )
    .slice(0, MAX_CREW);

  const castList = cast.slice(0, MAX_CAST);
  if (castList.length === 0 && crewList.length === 0) return null;

  return (
    <section>
      <SectionHeading>{t.movie.castCrew}</SectionHeading>

      <div className="mt-4 grid gap-8 sm:grid-cols-2">
        {castList.length > 0 && (
          <div>
            <h3 className="eyebrow">{t.movie.cast}</h3>
            <ul className="mt-3 space-y-2.5">
              {castList.map((person) => (
                <li key={person.id}>
                  <Link href={`/person/${person.id}`} prefetch={false} className={rowClass}>
                    <PersonAvatar
                      src={profileUrl(person.profile_path, "w185")}
                      name={person.name}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-text transition-colors duration-150 group-hover:text-brand">
                        {person.name}
                      </p>
                      {person.character && (
                        <p className="truncate text-[11.5px] text-text-tertiary">
                          {person.character}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {crewList.length > 0 && (
          <div>
            <h3 className="eyebrow">{t.movie.crew}</h3>
            <ul className="mt-3 space-y-2.5">
              {crewList.map((person) => (
                <li key={person.id}>
                  <Link href={`/person/${person.id}`} prefetch={false} className={rowClass}>
                    <PersonAvatar
                      src={profileUrl(person.profile_path, "w185")}
                      name={person.name}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-text transition-colors duration-150 group-hover:text-brand">
                        {person.name}
                      </p>
                      <p className="truncate text-[11.5px] text-text-tertiary">
                        {[
                          ...new Set(
                            person.jobs.map((job) => jobLabel(job, locale)),
                          ),
                        ].join(" / ")}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
