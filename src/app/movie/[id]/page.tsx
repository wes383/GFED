import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowUpRightIcon } from "lucide-react";
import AwardsPanel from "@/components/AwardsPanel";
import CastCrewPanel from "@/components/CastCrewPanel";
import FeedbackLink from "@/components/FeedbackLink";
import HeroBackdrop from "@/components/HeroBackdrop";
import HeroTone from "@/components/HeroTone";
import JsonLd from "@/components/JsonLd";
import MovieCard from "@/components/MovieCard";
import Poster from "@/components/Poster";
import RankingsPanel from "@/components/RankingsPanel";
import RatingPanel from "@/components/RatingPanel";
import ScorePanel from "@/components/ScorePanel";
import SectionHeading from "@/components/SectionHeading";
import ShareButton from "@/components/ShareButton";
import WatchProviders from "@/components/WatchProviders";
import { Button } from "@/components/ui/button";
import { getMovieProfile } from "@/lib/awards";
import { countryLabel, countryName } from "@/lib/countries";
import { isCrawlerRequest } from "@/lib/crawler";
import { fill, yearOf } from "@/lib/format";
import {
  getClientIp,
  getUserAgent,
  getVisitorCountry,
  hasMdblistBypass,
} from "@/lib/geo";
import { getI18n, getLocale } from "@/lib/i18n";
import { getRatings } from "@/lib/mdblist";
import { loadMovie } from "@/lib/movieData";
import type { Locale } from "@/lib/prefs";
import { scoreMovie } from "@/lib/score";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import {
  backdropUrl,
  findByImdbId,
  findTitleKind,
  posterUrl,
  type TmdbMovieDetail,
} from "@/lib/tmdb";

const IMDB_ID = /^tt\d{7,9}$/;

const STATUS_LABELS: Record<string, Record<Locale, string>> = {
  Released: { zh: "已上映", en: "Released" },
  "Post Production": { zh: "后期制作", en: "Post Production" },
  "In Production": { zh: "制作中", en: "In Production" },
  Planned: { zh: "计划中", en: "Planned" },
  Canceled: { zh: "已取消", en: "Canceled" },
  Rumored: { zh: "传闻", en: "Rumored" },
};

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ id }, locale] = await Promise.all([params, getLocale()]);
  const movie = await loadMovie(id, locale);
  if (!movie) {
    if (IMDB_ID.test(id)) {
      const match = await findTitleKind(id, locale).catch(() => null);
      if (match && match.kind !== "movie") {
        return {
          title: match.title,
          robots: { index: false, follow: false },
        };
      }
    }
    return { title: "GFED" };
  }
  const year = yearOf(movie.release_date);
  const title = year ? `${movie.title} (${year})` : movie.title;
  const description = movie.overview || undefined;

  return {
    title,
    description,
    alternates: { canonical: `/movie/${movie.id}` },
    openGraph: {
      title,
      description,
      type: "video.movie",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function MoviePage({ params }: Props) {
  const [
    { id },
    { locale, t },
    crawler,
    country,
    clientIp,
    userAgent,
    bypass,
  ] = await Promise.all([
    params,
    getI18n(),
    isCrawlerRequest(),
    getVisitorCountry(),
    getClientIp(),
    getUserAgent(),
    hasMdblistBypass(),
  ]);

  // IMDb URLs are aliases; send them to the canonical TMDB URL for good.
  if (IMDB_ID.test(id)) {
    const found = await findByImdbId(id, locale).catch(() => null);
    if (found) permanentRedirect(`/movie/${found.id}`);
  }

  const movie = await loadMovie(id, locale);
  const imdbId = movie?.imdb_id ?? (IMDB_ID.test(id) ? id : null);
  const tvMatch =
    !movie && imdbId
      ? await findTitleKind(imdbId, locale).catch(() => null)
      : null;
  const isTv = Boolean(tvMatch && tvMatch.kind !== "movie");

  const [profile, ratings] = await Promise.all([
    imdbId ? getMovieProfile(imdbId).catch(() => null) : null,
    isTv || !imdbId
      ? null
      : getRatings(imdbId, {
          cacheOnly: crawler,
          clientIp,
          userAgent,
          path: `/movie/${id}`,
          releaseDate: movie?.release_date ?? null,
          bypass,
        }),
  ]);
  const media = ratings?.status === "ok" ? ratings.media : null;
  const ratingsUnavailable = ratings?.status === "unavailable";

  if (tvMatch && tvMatch.kind !== "movie") {
    const tvTitle = profile?.title ?? tvMatch.title;
    const tvYear = profile?.year ?? null;
    const tvRankings = profile?.rankings ?? [];
    const tvAwards = profile?.awards ?? [];

    return (
      <div className="shell py-10 sm:py-14">
        <header className="max-w-2xl">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="font-title text-[26px] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
              {tvTitle}
            </h1>
            {tvYear != null && (
              <span className="text-[13px] tabular-nums text-text-tertiary">
                {tvYear}
              </span>
            )}
          </div>
          <p className="mt-4 text-[13.5px] leading-[1.75] text-text-secondary">
            {t.movie.tvNotice}
          </p>
        </header>

        <div className="mt-10 max-w-3xl space-y-10">
          {tvRankings.length > 0 && (
            <RankingsPanel rankings={tvRankings} locale={locale} t={t} />
          )}
          {tvAwards.length > 0 && (
            <AwardsPanel awards={tvAwards} locale={locale} t={t} />
          )}
          {tvRankings.length === 0 && tvAwards.length === 0 && (
            <p className="text-[13px] text-text-tertiary">{t.movie.tvEmpty}</p>
          )}
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline" className="h-10 sm:h-7">
            <Link href="/">{t.common.backHome}</Link>
          </Button>
          <Button asChild size="sm" variant="ghost" className="h-10 sm:h-7">
            <Link href="/lists">{t.nav.lists}</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!movie && !profile) notFound();

  const title = movie?.title ?? profile!.title;
  const originalTitle =
    movie && movie.original_title !== movie.title ? movie.original_title : null;
  const year = movie ? yearOf(movie.release_date) : profile?.year;
  const runtime = movie?.runtime ?? profile?.runtime_min ?? null;
  const directors = movie ? directorsOf(movie) : [];
  const director = directors[0] ?? null;
  const directorName = director?.name ?? profile?.director ?? null;
  const countries = (
    movie
      ? movie.production_countries.map((country) => country.name)
      : (profile?.countries ?? [])
  ).map((name) => countryName(name, locale));
  const genres = movie?.genres.map((genre) => genre.name) ?? [];
  const awards = profile?.awards ?? [];
  const rankings = profile?.rankings ?? [];
  const backdropPath = movie?.backdrop_path ?? null;
  // Only TMDB's documented sizes are used: w780 and w1280 for normal screens,
  // and the original once the viewport needs more than 1280 pixels of artwork.
  // TMDB does not report the original's width, so its descriptor simply has to
  // beat 1280 for the browser to prefer it on wider screens.
  const backdropCandidates = [
    { width: 780, size: "w780" },
    { width: 1280, size: "w1280" },
    { width: 3840, size: "original" },
  ]
    .map(({ width, size }) => ({ width, src: backdropUrl(backdropPath, size) }))
    .filter(
      (candidate): candidate is { width: number; src: string } =>
        candidate.src !== null,
    );
  const backdropLow = backdropUrl(backdropPath, "w300");
  const backdropProbe = backdropUrl(backdropPath, "w300");
  const posterImage = posterUrl(movie?.poster_path ?? null, "w500");

  const certification = movie ? certificationOf(movie) : null;
  const writers = movie ? writersOf(movie) : [];
  const cast =
    movie?.credits.cast.slice(0, 4).map(({ id, name }) => ({ id, name })) ?? [];
  const languages = movie ? languageNames(movie, locale) : "";
  const keywords = movie?.keywords.keywords.slice(0, 8) ?? [];
  const related = movie ? relatedOf(movie) : [];
  const score = scoreMovie(profile, media);

  const videos = movie?.videos?.results ?? [];
  const trailer =
    videos.find(
      (video) =>
        video.site === "YouTube" &&
        video.type === "Trailer" &&
        video.official,
    ) ??
    videos.find(
      (video) =>
        video.site === "YouTube" &&
        (video.type === "Trailer" || video.type === "Teaser"),
    ) ??
    null;

  const watchRegions = movie?.["watch/providers"]?.results ?? {};
  // Resolved on the server so the client renders the same option labels and
  // order: Node and browsers carry different ICU data for region names.
  const watchRegionOptions = (() => {
    const collator = new Intl.Collator(
      locale === "zh" ? "zh-Hans-CN-u-co-pinyin" : "en",
      { sensitivity: "base" },
    );
    return Object.keys(watchRegions)
      .map((code) => ({ code, label: countryLabel(code, locale) }))
      .sort((a, b) => collator.compare(a.label, b.label));
  })();

  const statusLabel = movie?.status
    ? (STATUS_LABELS[movie.status]?.[locale] ?? movie.status)
    : null;

  const originalLanguage = movie?.original_language
    ? (languageName(movie.original_language, locale) ??
      movie.original_language)
    : null;

  const premiereDate = movie
    ? (movie.release_dates.results
        .flatMap((entry) => entry.release_dates)
        .map((entry) => entry.release_date.slice(0, 10))
        .filter(Boolean)
        .sort()[0] ?? null)
    : null;

  const movieJsonLd: Record<string, unknown> | null = movie
    ? {
        "@context": "https://schema.org",
        "@type": "Movie",
        name: movie.title,
        ...(originalTitle ? { alternateName: originalTitle } : {}),
        url: `${SITE_URL}/movie/${movie.id}`,
        ...(posterImage ? { image: posterImage } : {}),
        ...(movie.overview ? { description: movie.overview } : {}),
        ...(movie.release_date ? { datePublished: movie.release_date } : {}),
        ...(movie.runtime ? { duration: `PT${movie.runtime}M` } : {}),
        ...(movie.genres.length > 0
          ? { genre: movie.genres.map((genre) => genre.name) }
          : {}),
        ...(countries.length > 0 ? { countryOfOrigin: countries } : {}),
        ...(director
          ? {
              director: {
                "@type": "Person",
                name: director.name,
                url: `${SITE_URL}/person/${director.id}`,
              },
            }
          : {}),
        ...(movie.credits.cast.length > 0
          ? {
              actor: movie.credits.cast.slice(0, 8).map((member) => ({
                "@type": "Person",
                name: member.name,
                url: `${SITE_URL}/person/${member.id}`,
              })),
            }
          : {}),
        ...(score.total !== null
          ? {
              review: {
                "@type": "Review",
                name: "GFED Score",
                author: {
                  "@type": "Organization",
                  name: "GFED",
                  url: SITE_URL,
                },
                reviewRating: {
                  "@type": "Rating",
                  ratingValue: score.total,
                  bestRating: 100,
                  worstRating: 0,
                },
              },
            }
          : {}),
      }
    : null;

  const details: [string, string][] = [];
  if (movie) {
    if (movie.release_date) {
      details.push([
        t.movie.releaseDate,
        formatDate(movie.release_date, locale),
      ]);
    }
    if (premiereDate && premiereDate !== movie.release_date) {
      details.push([t.movie.premiere, formatDate(premiereDate, locale)]);
    }
    if (languages) details.push([t.movie.languages, languages]);
    if (originalLanguage) {
      details.push([t.movie.originalLanguage, originalLanguage]);
    }
    if (statusLabel) details.push([t.movie.status, statusLabel]);
    if (movie.budget > 0) {
      details.push([t.movie.budget, formatMoney(movie.budget, locale)]);
    }
    if (movie.revenue > 0) {
      details.push([t.movie.revenue, formatMoney(movie.revenue, locale)]);
    }
    const companies = movie.production_companies
      .slice(0, 3)
      .map((company) => company.name)
      .join(" / ");
    if (companies) details.push([t.movie.companies, companies]);
    if (movie.belongs_to_collection) {
      details.push([t.movie.collection, movie.belongs_to_collection.name]);
    }
  }

  const facts = [
    certification,
    runtime != null ? fill(t.movie.minutes, { n: runtime }) : null,
    countries.join(" / ") || null,
    genres.join(" / ") || null,
  ]
    .filter(Boolean)
    .join("  ·  ");

  const links = [
    trailer
      ? {
          label: t.movie.trailer,
          href: `https://www.youtube.com/watch?v=${trailer.key}`,
        }
      : null,
    imdbId ? { label: "IMDb", href: `https://www.imdb.com/title/${imdbId}/` } : null,
    movie ? { label: "TMDB", href: `https://www.themoviedb.org/movie/${movie.id}` } : null,
    movie
      ? { label: "Letterboxd", href: `https://letterboxd.com/tmdb/${movie.id}` }
      : null,
    movie?.homepage
      ? { label: t.movie.officialSite, href: movie.homepage }
      : null,
  ].filter((link): link is { label: string; href: string } => link !== null);

  return (
    <>
      {movieJsonLd && <JsonLd data={movieJsonLd} />}

      {backdropCandidates.length > 0 && backdropLow && backdropProbe && (
        <div
          data-hero-backdrop
          className="relative -mt-14 h-[calc(clamp(280px,60vw,420px)_+_3.5rem)] overflow-hidden bg-bg sm:h-[calc(clamp(220px,34vw,520px)_+_3.5rem)] lg:h-[calc(60vh_+_3.5rem)]"
        >
          <HeroBackdrop low={backdropLow} high={backdropCandidates} />
          <HeroTone src={backdropProbe} />
        </div>
      )}

      <article
        className={cn(
          "shell relative z-10 py-8 sm:py-12",
          backdropCandidates.length > 0 && "-mt-14 sm:-mt-20",
        )}
      >
        <div className="grid gap-8 sm:grid-cols-[176px_minmax(0,1fr)] sm:gap-10 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-14">
          <div className="sm:sticky sm:top-8 sm:self-start">
            <div className="relative aspect-[2/3] w-36 overflow-hidden rounded-md border border-border-subtle bg-surface-2 sm:w-full">
              <Poster
                src={posterImage}
                alt={title}
                sizes="(max-width: 640px) 144px, (max-width: 1024px) 176px, 236px"
                priority
              />
            </div>
  
            {links.length > 0 && (
              <div className="mt-3 hidden flex-wrap items-center gap-x-3.5 gap-y-1 sm:flex">
                {links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-0.5 rounded-sm text-[11.5px] text-text-tertiary transition-colors duration-150 outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring active:text-text"
                  >
                    {link.label}
                    <ArrowUpRightIcon
                      aria-hidden
                      className="size-2.5 opacity-60 transition-opacity group-hover:opacity-100"
                    />
                  </a>
                ))}
              </div>
            )}
          </div>
  
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="font-title text-[26px] leading-[1.15] font-semibold tracking-[-0.02em] text-text sm:text-[32px]">
                {title}
              </h1>
              {year != null && (
                <span className="text-[13px] tabular-nums text-text-tertiary">
                  {year}
                </span>
              )}
            </div>
            {originalTitle && (
              <p className="mt-1.5 text-ui text-text-tertiary">{originalTitle}</p>
            )}
  
            {facts && (
              <p className="mt-3.5 text-[11.5px] tabular-nums text-text-secondary">
                {facts}
              </p>
            )}
  
            {(directorName || writers.length > 0 || cast.length > 0) && (
              <dl className="mt-3.5 grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[12.5px]">
                {directorName && (
                  <>
                    <dt className="text-text-tertiary">{t.movie.director}</dt>
                    <dd className="text-text">
                      {directors.length > 0
                        ? directors.map((member, index) => (
                            <span key={`${member.id}-${index}`}>
                              {index > 0 && " / "}
                              <PersonLink person={member} />
                            </span>
                          ))
                        : directorName}
                    </dd>
                  </>
                )}
                {writers.length > 0 && (
                  <>
                    <dt className="text-text-tertiary">{t.movie.writers}</dt>
                    <dd className="text-text">
                      {writers.map((writer, index) => (
                        <span key={`${writer.id}-${index}`}>
                          {index > 0 && " / "}
                          <PersonLink person={writer} />
                        </span>
                      ))}
                    </dd>
                  </>
                )}
                {cast.length > 0 && (
                  <>
                    <dt className="text-text-tertiary">{t.movie.cast}</dt>
                    <dd className="text-text">
                      {cast.map((member, index) => (
                        <span key={`${member.id}-${index}`}>
                          {index > 0 && " / "}
                          <PersonLink person={member} />
                        </span>
                      ))}
                    </dd>
                  </>
                )}
              </dl>
            )}
  
            {movie?.tagline && (
              <p className="mt-6 max-w-[54ch] text-[14px] leading-relaxed text-text-tertiary italic">
                {movie.tagline}
              </p>
            )}
  
            <p className="mt-6 max-w-[62ch] text-[13.5px] leading-[1.75] text-text-secondary">
              {movie?.overview || t.movie.noSynopsis}
            </p>
  
            {links.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 sm:hidden">
                {links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-10 items-center gap-0.5 rounded-sm px-1 -mx-1 py-2 text-[11.5px] text-text-tertiary transition-colors duration-150 outline-none hover:text-text focus-visible:ring-2 focus-visible:ring-brand-ring active:bg-surface-2 active:text-text"
                  >
                    {link.label}
                    <ArrowUpRightIcon aria-hidden className="size-2.5 opacity-60" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
  
        <div className="mt-10 space-y-10">
          <ScorePanel score={score} t={t} unavailable={ratingsUnavailable} />

          <RatingPanel
            media={media}
            locale={locale}
            t={t}
            unavailable={ratingsUnavailable}
          />

          {Object.keys(watchRegions).length > 0 && (
            <WatchProviders
              regions={watchRegions}
              options={watchRegionOptions}
              t={t}
              defaultRegion={country}
            />
          )}
  
          {awards.length > 0 && (
            <AwardsPanel awards={awards} locale={locale} t={t} />
          )}
  
          {rankings.length > 0 && (
            <RankingsPanel rankings={rankings} locale={locale} t={t} />
          )}

          {movie && (
            <CastCrewPanel
              cast={movie.credits.cast}
              crew={movie.credits.crew}
              locale={locale}
              t={t}
            />
          )}
  
          {(details.length > 0 || keywords.length > 0) && (
            <section>
              <SectionHeading>{t.movie.details}</SectionHeading>

              <dl className="mt-4 grid grid-cols-1 gap-x-10 gap-y-4 text-[12.5px] sm:grid-cols-2 lg:grid-cols-3">
                {details.map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-[11px] text-text-quaternary">{label}</dt>
                    <dd className="mt-1 text-text">{value}</dd>
                  </div>
                ))}

                {keywords.length > 0 && (
                  <div className="min-w-0 sm:col-span-2 lg:col-span-3">
                    <dt className="text-[11px] text-text-quaternary">
                      {t.movie.keywords}
                    </dt>
                    <dd className="mt-1 flex flex-wrap gap-1.5">
                      {keywords.map((keyword) => (
                        <span
                          key={keyword.id}
                          className="rounded-xs border border-border-subtle bg-surface-2 px-1.5 py-0.5 text-[11px] text-text-tertiary"
                        >
                          {keyword.name}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {related.length > 0 && (
            <section>
              <SectionHeading>{t.movie.related}</SectionHeading>
  
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {related.map((item) => (
                  <MovieCard
                    key={item.id}
                    href={`/movie/${item.id}`}
                    title={item.title}
                    meta={yearOf(item.release_date) ?? ""}
                    poster={posterUrl(item.poster_path, "w342")}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <FeedbackLink
          label={t.common.feedback}
          locale={locale}
          page={`/movie/${id}`}
          subjectType="movie"
          subjectId={imdbId}
          subjectTitle={title}
          action={
            <ShareButton
              label={t.common.share}
              copiedLabel={t.common.linkCopied}
            />
          }
        />
      </article>    </>
  );
}

function certificationOf(movie: TmdbMovieDetail) {
  const origin = movie.origin_country[0];
  // Prefer the widely recognised MPAA rating, then the film's home country.
  const countries =
    origin && origin !== "US" ? ["US", origin] : ["US"];

  for (const country of countries) {
    const entry = movie.release_dates.results.find(
      (item) => item.iso_3166_1 === country,
    );
    const certification = entry?.release_dates.find(
      (item) => item.certification,
    )?.certification;
    if (certification) return certification;
  }

  return null;
}

function directorsOf(movie: TmdbMovieDetail) {
  const directors = new Map<number, string>();
  for (const member of movie.credits.crew) {
    if (member.job === "Director") directors.set(member.id, member.name);
  }
  return [...directors].map(([id, name]) => ({ id, name }));
}

function writersOf(movie: TmdbMovieDetail) {
  const writers = new Map<number, string>();
  for (const member of movie.credits.crew) {
    if (member.job === "Writer" || member.job === "Screenplay") {
      writers.set(member.id, member.name);
    }
  }
  return [...writers]
    .slice(0, 3)
    .map(([id, name]) => ({ id, name }));
}

function PersonLink({ person }: { person: { id: number; name: string } }) {
  return (
    <Link
      href={`/person/${person.id}`}
      prefetch={false}
      className="rounded-sm transition-colors duration-150 outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring active:text-brand"
    >
      {person.name}
    </Link>
  );
}

function languageName(code: string, locale: Locale) {
  // TMDB occasionally returns "cn" for Chinese, which is not a valid
  // ISO 639-1 language code and would otherwise stay untranslated.
  const normalized = code === "cn" ? "zh" : code;
  const names = new Intl.DisplayNames(
    [locale === "zh" ? "zh-CN" : "en-US"],
    { type: "language" },
  );
  return names.of(normalized) ?? null;
}

function languageNames(movie: TmdbMovieDetail, locale: Locale) {
  const names = movie.spoken_languages.map(
    (language) =>
      languageName(language.iso_639_1, locale) ?? language.english_name,
  );
  return [...new Set(names)].join(" / ");
}

function relatedOf(movie: TmdbMovieDetail) {
  const items =
    movie.recommendations.results.length > 0
      ? movie.recommendations.results
      : movie.similar.results;

  return items.filter((item) => item.id !== movie.id).slice(0, 6);
}

function formatDate(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function formatMoney(value: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}
