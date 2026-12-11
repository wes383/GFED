import type { Metadata } from "next";
import { ArrowUpRightIcon } from "lucide-react";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import MovieCard from "@/components/MovieCard";
import Poster from "@/components/Poster";
import SectionHeading from "@/components/SectionHeading";
import { fill, yearOf } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import type { Locale } from "@/lib/prefs";
import { SITE_URL } from "@/lib/site";
import {
  getPerson,
  posterUrl,
  profileUrl,
  type TmdbPersonCredit,
  type TmdbPersonDetail,
} from "@/lib/tmdb";

interface Props {
  params: Promise<{ id: string }>;
}

const JOB_LABELS: Record<string, Record<Locale, string>> = {
  Director: { zh: "导演", en: "Director" },
  Writer: { zh: "编剧", en: "Writer" },
  Screenplay: { zh: "编剧", en: "Screenplay" },
  Story: { zh: "故事", en: "Story" },
  Producer: { zh: "制片人", en: "Producer" },
  "Executive Producer": { zh: "执行制片人", en: "Executive Producer" },
  Editor: { zh: "剪辑", en: "Editor" },
  "Director of Photography": { zh: "摄影", en: "Director of Photography" },
  "Original Music Composer": { zh: "配乐", en: "Original Music Composer" },
  "Production Design": { zh: "艺术指导", en: "Production Design" },
  "Costume Design": { zh: "服装设计", en: "Costume Design" },
  "Visual Effects Supervisor": {
    zh: "视觉特效",
    en: "Visual Effects Supervisor",
  },
};

const DEPARTMENT_LABELS: Record<string, Record<Locale, string>> = {
  Acting: { zh: "演员", en: "Acting" },
  Directing: { zh: "导演", en: "Directing" },
  Writing: { zh: "编剧", en: "Writing" },
  Production: { zh: "制片", en: "Production" },
  Camera: { zh: "摄影", en: "Camera" },
  Editing: { zh: "剪辑", en: "Editing" },
  Art: { zh: "美术", en: "Art" },
  Sound: { zh: "声音", en: "Sound" },
  "Costume & Make-Up": { zh: "服装与化妆", en: "Costume & Make-Up" },
  "Visual Effects": { zh: "视觉特效", en: "Visual Effects" },
  Crew: { zh: "剧组", en: "Crew" },
};

const JOB_RANK: Record<string, number> = {
  Director: 0,
  Writer: 1,
  Screenplay: 1,
  Story: 2,
  Producer: 3,
  "Executive Producer": 4,
};

async function loadPerson(id: string, locale: Locale) {
  const personId = Number(id);
  if (!Number.isInteger(personId)) return null;
  try {
    return await getPerson(personId, locale);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ id }, { locale, t }] = await Promise.all([params, getI18n()]);
  const person = await loadPerson(id, locale);
  if (!person) return { title: "GFED" };

  const bio = person.biography.trim();
  const description = bio
    ? bio.length > 160
      ? `${bio.slice(0, 157)}…`
      : bio
    : fill(t.person.description, { name: person.name });

  return {
    title: person.name,
    description,
    alternates: { canonical: `/person/${person.id}` },
    openGraph: {
      title: `${person.name} · GFED`,
      description,
      type: "profile",
    },
    twitter: { card: "summary_large_image" },
  };
}

interface FilmCredit {
  id: number;
  title: string;
  poster: string | null;
  date: string;
  roles: string[];
}

/** Merge duplicate movie entries and keep every distinct role for the credit. */
function collectCredits(items: TmdbPersonCredit[], kind: "cast" | "crew") {
  const map = new Map<
    number,
    { credit: TmdbPersonCredit; title: string; roles: Set<string> }
  >();

  for (const item of items) {
    if (item.media_type !== "movie" || !item.title) continue;
    // Hide obscure entries that only a handful of people have rated.
    if ((item.vote_count ?? 0) <= 5) continue;

    const entry = map.get(item.id) ?? {
      credit: item,
      title: item.title,
      roles: new Set<string>(),
    };

    const role = kind === "cast" ? item.character?.trim() : item.job?.trim();
    if (role) entry.roles.add(role);
    // Prefer an entry that actually has artwork.
    if (!entry.credit.poster_path && item.poster_path) entry.credit = item;
    map.set(item.id, entry);
  }

  return [...map.values()]
    .map<FilmCredit>(({ credit, title, roles }) => ({
      id: credit.id,
      title,
      poster: credit.poster_path,
      date: credit.release_date ?? "",
      roles: [...roles].sort(
        (a, b) => (JOB_RANK[a] ?? 99) - (JOB_RANK[b] ?? 99) || a.localeCompare(b),
      ),
    }))
    .sort((a, b) => (b.date || "0").localeCompare(a.date || "0"));
}

export default async function PersonPage({ params }: Props) {
  const [{ id }, { locale, t }] = await Promise.all([params, getI18n()]);
  const person = await loadPerson(id, locale);
  if (!person) notFound();

  const acting = collectCredits(person.combined_credits.cast, "cast");
  const crew = collectCredits(person.combined_credits.crew, "crew");
  const crewFirst = person.known_for_department !== "Acting" && crew.length > 0;

  const sections = crewFirst
    ? [
        { key: "crew" as const, title: t.person.crew, credits: crew },
        { key: "acting" as const, title: t.person.acting, credits: acting },
      ]
    : [
        { key: "acting" as const, title: t.person.acting, credits: acting },
        { key: "crew" as const, title: t.person.crew, credits: crew },
      ];

  const knownFor =
    DEPARTMENT_LABELS[person.known_for_department]?.[locale] ??
    person.known_for_department;
  const links = personLinks(person.external_ids);
  const biography = person.biography.trim();
  const portrait = profileUrl(person.profile_path, "w500");

  const personJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    url: `${SITE_URL}/person/${person.id}`,
    ...(portrait ? { image: portrait } : {}),
    ...(biography ? { description: biography.slice(0, 500) } : {}),
    ...(person.birthday ? { birthDate: person.birthday } : {}),
    ...(person.deathday ? { deathDate: person.deathday } : {}),
    ...(person.place_of_birth
      ? { birthPlace: { "@type": "Place", name: person.place_of_birth } }
      : {}),
    ...(knownFor ? { jobTitle: knownFor } : {}),
    ...(links.length > 0
      ? { sameAs: links.map((link) => link.href) }
      : {}),
  };

  return (
    <div className="shell py-10 sm:py-14">
      <JsonLd data={personJsonLd} />

      <div className="grid gap-8 sm:grid-cols-[176px_minmax(0,1fr)] sm:gap-10 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-14">
        <div className="sm:sticky sm:top-8 sm:self-start">
          <div className="relative aspect-[2/3] w-36 overflow-hidden rounded-md border border-border-subtle bg-surface-2 sm:w-full">
            <Poster
              src={portrait}
              alt={person.name}
              sizes="(max-width: 640px) 144px, (max-width: 1024px) 176px, 236px"
              priority
            />
          </div>

          {links.length > 0 && (
            <div className="mt-3 hidden sm:block">
              <PersonLinks links={links} />
            </div>
          )}
        </div>

        <div className="min-w-0">
          <h1 className="font-title text-[26px] leading-[1.15] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
            {person.name}
          </h1>

          {(knownFor || person.birthday || person.deathday || person.place_of_birth) && (
            <dl className="mt-3.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[12.5px]">
              {knownFor && (
                <>
                  <dt className="whitespace-nowrap text-text-tertiary">{t.person.knownFor}</dt>
                  <dd className="text-text">{knownFor}</dd>
                </>
              )}
              {person.birthday && (
                <>
                  <dt className="whitespace-nowrap text-text-tertiary">{t.person.birthday}</dt>
                  <dd className="tabular-nums text-text">
                    {formatDate(person.birthday, locale)}
                  </dd>
                </>
              )}
              {person.deathday && (
                <>
                  <dt className="whitespace-nowrap text-text-tertiary">{t.person.died}</dt>
                  <dd className="tabular-nums text-text">
                    {formatDate(person.deathday, locale)}
                  </dd>
                </>
              )}
              {person.place_of_birth && (
                <>
                  <dt className="whitespace-nowrap text-text-tertiary">{t.person.placeOfBirth}</dt>
                  <dd className="text-text">{person.place_of_birth}</dd>
                </>
              )}
            </dl>
          )}

          {links.length > 0 && (
            <div className="mt-4 sm:hidden">
              <PersonLinks links={links} />
            </div>
          )}

          <section className="mt-8 max-w-[62ch]">
            <p className="whitespace-pre-line text-[13.5px] leading-[1.75] text-text-secondary">
              {biography || t.person.noBiography}
            </p>
          </section>
        </div>
      </div>

      {acting.length > 0 || crew.length > 0 ? (
        <div className="mt-10 space-y-10">
          {sections.map(({ key, title, credits }) =>
            credits.length > 0 ? (
              <section key={key}>
                <SectionHeading
                  aside={fill(
                    credits.length === 1
                      ? t.person.creditsOne
                      : t.person.credits,
                    { n: credits.length },
                  )}
                >
                  {title}
                </SectionHeading>

                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {credits.map((credit, index) => {
                    const role = credit.roles
                      .map((item) =>
                        key === "crew"
                          ? (JOB_LABELS[item]?.[locale] ?? item)
                          : item,
                      )
                      .slice(0, 2)
                      .join(" / ");
                    const meta = [yearOf(credit.date), role]
                      .filter(Boolean)
                      .join(" · ");

                    return (
                      <MovieCard
                        key={credit.id}
                        href={`/movie/${credit.id}`}
                        title={credit.title}
                        meta={meta}
                        poster={posterUrl(credit.poster, "w342")}
                        priority={index < 6}
                      />
                    );
                  })}
                </div>
              </section>
            ) : null,
          )}
        </div>
      ) : (
        <p className="mt-10 text-ui text-text-tertiary">{t.person.noCredits}</p>
      )}
    </div>
  );
}

function PersonLinks({
  links,
}: {
  links: { label: string; href: string }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex items-center gap-0.5 rounded-sm py-1 text-[11.5px] text-text-tertiary transition-colors duration-150 outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring"
        >
          {link.label}
          <ArrowUpRightIcon
            aria-hidden
            className="size-2.5 opacity-60 transition-opacity group-hover:opacity-100"
          />
        </a>
      ))}
    </div>
  );
}

function personLinks(ids: TmdbPersonDetail["external_ids"]) {
  if (!ids) return [];

  const links: { label: string; href: string }[] = [];

  if (ids.imdb_id) {
    links.push({
      label: "IMDb",
      href: `https://www.imdb.com/name/${encodeURIComponent(ids.imdb_id)}/`,
    });
  }
  if (ids.instagram_id) {
    links.push({
      label: "Instagram",
      href: `https://www.instagram.com/${encodeURIComponent(ids.instagram_id)}/`,
    });
  }
  if (ids.twitter_id) {
    links.push({
      label: "X",
      href: `https://x.com/${encodeURIComponent(ids.twitter_id)}`,
    });
  }
  if (ids.facebook_id) {
    links.push({
      label: "Facebook",
      href: `https://www.facebook.com/${encodeURIComponent(ids.facebook_id)}`,
    });
  }
  if (ids.tiktok_id) {
    links.push({
      label: "TikTok",
      href: `https://www.tiktok.com/@${encodeURIComponent(ids.tiktok_id)}`,
    });
  }
  if (ids.youtube_id) {
    links.push({
      label: "YouTube",
      href: ids.youtube_id.startsWith("UC")
        ? `https://www.youtube.com/channel/${encodeURIComponent(ids.youtube_id)}`
        : `https://www.youtube.com/@${encodeURIComponent(ids.youtube_id)}`,
    });
  }
  return links;
}

function formatDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}
