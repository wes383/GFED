"use client";

import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  FilmIcon,
  RotateCcwIcon,
  ShuffleIcon,
  SnowflakeIcon,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Poster from "@/components/Poster";
import {
  MAX_CHRISTMAS_SCORE,
  drawChristmasMovies,
  type ChristmasAnswers,
  type ChristmasDraw,
  type ChristmasMovie,
  type ChristmasMovieInfo,
  type ChristmasQuestionId,
  type ScoredChristmasMovie,
} from "@/lib/christmasMovies";
import {
  getChristmasCopy,
  getChristmasEraShortLabel,
  getChristmasOptionLabel,
  getChristmasQuestions,
  type ChristmasCopy,
} from "@/lib/christmasQuiz";
import { fill } from "@/lib/format";
import type { Locale } from "@/lib/prefs";
import { cn } from "@/lib/utils";

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

function getCompleteAnswers(
  answers: Partial<ChristmasAnswers>,
  questionIds: ChristmasQuestionId[],
): ChristmasAnswers | null {
  if (!questionIds.every((key) => answers[key] !== undefined)) return null;

  return {
    ...answers,
    non_english: questionIds.includes("non_english")
      ? answers.non_english
      : "可以",
  } as ChristmasAnswers;
}

function ProgressHeader({
  copy,
  current,
  total,
}: {
  copy: ChristmasCopy;
  current: number;
  total: number;
}) {
  const valueText = fill(copy.quiz.questionOf, { current, total });

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="eyebrow flex items-center gap-2">
          <SnowflakeIcon aria-hidden className="size-3.5 text-brand" />
          {copy.quiz.progressLabel}
        </p>
        <p className="text-[12px] tabular-nums text-text-tertiary">
          <span className="font-semibold text-text">{pad2(current)}</span>
          <span className="mx-1 text-text-quaternary">/</span>
          {pad2(total)}
        </p>
      </div>

      <div
        role="progressbar"
        aria-label={copy.quiz.progressLabel}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={valueText}
        className="mt-3 grid gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: total }, (_, index) => {
          const reached = index < current;
          return (
            <span
              key={index}
              aria-hidden
              className={cn(
                "h-1.5 rounded-full transition-colors duration-300 ease-soft",
                reached ? "bg-brand" : "bg-surface-3",
              )}
            />
          );
        })}
      </div>
    </div>
  );
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <dt className="text-[11px] leading-none text-text-quaternary">{label}</dt>
      <dd className="mt-1.5 text-[12.5px] leading-relaxed text-text-secondary">
        {children}
      </dd>
    </div>
  );
}

function movieOtherLabel(
  movie: ChristmasMovie,
  copy: ChristmasCopy,
): string {
  const parts = [
    movie.non_english ? copy.result.nonEnglish : copy.result.english,
  ];
  if (movie.animation) parts.push(copy.result.animation);
  if (movie.kid_safe) parts.push(copy.result.kidSafe);
  return parts.join(" · ");
}

const TITLE_LINK =
  "rounded-sm outline-none transition-colors duration-150 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand-ring active:text-brand";

function formatRuntime(
  minutes: number | null | undefined,
  locale: Locale,
): string | null {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (locale === "zh") {
    if (hours === 0) return `${rest} 分钟`;
    return rest === 0 ? `${hours} 小时` : `${hours} 小时 ${rest} 分钟`;
  }
  if (hours === 0) return `${rest}m`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

function movieYearOf(
  movie: ChristmasMovie,
  info: ChristmasMovieInfo | null | undefined,
): string {
  const releaseYear = info?.releaseDate?.slice(0, 4);
  return releaseYear && /^\d{4}$/.test(releaseYear)
    ? releaseYear
    : String(movie.year);
}

function MainPickCard({
  item,
  locale,
  copy,
  headingRef,
  info,
}: {
  item: ScoredChristmasMovie;
  locale: Locale;
  copy: ChristmasCopy;
  headingRef: RefObject<HTMLHeadingElement | null>;
  info: ChristmasMovieInfo | null | undefined;
}) {
  const loading = info === undefined;
  const { movie, score } = item;
  const movieHref = `/movie/${movie.imdb_id}`;
  const displayTitle = info?.title || movie.title;
  const secondaryTitle =
    info?.title && info.title !== movie.title ? movie.title : null;
  const year = movieYearOf(movie, info);
  const runtime = formatRuntime(info?.runtime, locale);
  const genres = info?.genres ?? [];
  const certification = info?.certification ?? null;
  const facts = [
    {
      label: copy.result.facts.who,
      value: movie.who
        .map((value) => getChristmasOptionLabel(locale, "who", value))
        .join(" / "),
    },
    {
      label: copy.result.facts.mood,
      value: movie.mood
        .map((value) => getChristmasOptionLabel(locale, "mood", value))
        .join(" / "),
    },
    {
      label: copy.result.facts.level,
      value: getChristmasOptionLabel(
        locale,
        "christmas_level",
        movie.christmas_level,
      ),
    },
    {
      label: copy.result.facts.era,
      value: getChristmasEraShortLabel(locale, movie.era),
    },
    {
      label: copy.result.facts.taste,
      value: getChristmasOptionLabel(locale, "taste", movie.taste),
    },
    {
      label: copy.result.facts.other,
      value: movieOtherLabel(movie, copy),
    },
  ];

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-surface-1 shadow-xs">
      <div className="relative aspect-[16/8] w-full overflow-hidden bg-surface-2 sm:aspect-[16/5.5]">
        {info?.backdropUrl ? (
          <Poster
            src={info.backdropUrl}
            alt=""
            sizes="(max-width: 640px) 100vw, 860px"
            priority
          />
        ) : loading ? (
          <Skeleton className="h-full w-full rounded-none" />
        ) : (
          <div
            aria-hidden
            className="h-full w-full bg-[radial-gradient(circle_at_25%_20%,var(--xmas-gold-soft),transparent_60%),radial-gradient(circle_at_80%_60%,var(--xmas-teal-glow),transparent_55%)]"
          />
        )}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-surface-1 via-surface-1/30 to-transparent"
        />
        <span className="absolute top-4 right-4 inline-flex shrink-0 items-center rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[11px] leading-4 font-medium tabular-nums text-white backdrop-blur-sm sm:top-5 sm:right-5">
          {fill(copy.quiz.match, {
            score,
            max: MAX_CHRISTMAS_SCORE,
          })}
        </span>
      </div>

      <div className="relative px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="-mt-16 flex items-end gap-4 sm:-mt-24 sm:gap-7">
          <div className="relative aspect-[2/3] w-[104px] shrink-0 overflow-hidden rounded-xl border border-border bg-surface-2 shadow-md sm:w-[172px]">
            {loading && (
              <Skeleton className="absolute inset-0 z-10 rounded-none" />
            )}
            <Poster
              src={info?.posterUrl ?? null}
              alt={displayTitle}
              sizes="(max-width: 640px) 104px, 172px"
              priority
            />
          </div>

          <div className="min-w-0 flex-1 pb-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] tabular-nums text-text-tertiary">
              <span className="font-medium text-text-secondary">{year}</span>
              {certification && (
                <>
                  <span aria-hidden className="text-text-quaternary">
                    ·
                  </span>
                  <span>{certification}</span>
                </>
              )}
              {runtime && (
                <>
                  <span aria-hidden className="text-text-quaternary">
                    ·
                  </span>
                  <span>{runtime}</span>
                </>
              )}
              {genres.length > 0 && (
                <>
                  <span aria-hidden className="text-text-quaternary">
                    ·
                  </span>
                  <span>{genres.join(" / ")}</span>
                </>
              )}
              {loading && (
                <>
                  <span aria-hidden className="text-text-quaternary">
                    ·
                  </span>
                  <Skeleton className="h-3 w-16" />
                </>
              )}
            </div>

            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-2 max-w-[24ch] font-title text-[25px] leading-[1.08] font-semibold tracking-[-0.035em] text-text outline-none sm:text-[38px]"
            >
              <Link
                href={movieHref}
                target="_blank"
                rel="noopener noreferrer"
                prefetch={false}
                className={TITLE_LINK}
              >
                {displayTitle}
              </Link>
            </h2>

            {secondaryTitle && (
              <p className="mt-1.5 line-clamp-1 text-[12.5px] leading-snug text-text-tertiary">
                {secondaryTitle}
              </p>
            )}
          </div>
        </div>

        {loading ? (
          <div className="mt-5 space-y-2" aria-hidden>
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-11/12" />
            <Skeleton className="h-3.5 w-3/5" />
          </div>
        ) : (
          info?.overview && (
            <p className="mt-5 max-w-[70ch] text-[13.5px] leading-[1.75] text-text-secondary">
              {info.overview}
            </p>
          )
        )}

        <dl className="mt-5 grid gap-x-6 gap-y-3.5 border-t border-border-subtle pt-5 sm:grid-cols-3">
          {facts.map((fact) => (
            <Fact key={fact.label} label={fact.label}>
              {fact.value}
            </Fact>
          ))}
        </dl>

        <div className="mt-6">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-10 px-3 sm:h-8"
          >
            <Link
              href={movieHref}
              target="_blank"
              rel="noopener noreferrer"
              prefetch={false}
            >
              {copy.quiz.viewFilm}
              <ArrowUpRightIcon />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

export default function ChristmasMovieQuiz({
  locale,
  movies,
}: {
  locale: Locale;
  movies: readonly ChristmasMovie[];
}) {
  const copy = useMemo(() => getChristmasCopy(locale), [locale]);
  const questions = useMemo(() => getChristmasQuestions(locale), [locale]);
  const totalQuestions = questions.length;
  const questionIds = useMemo(
    () => questions.map((question) => question.id),
    [questions],
  );

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<ChristmasAnswers>>({});
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [draw, setDraw] = useState<ChristmasDraw | null>(null);
  const [drawVersion, setDrawVersion] = useState(0);
  const [details, setDetails] = useState<
    Record<string, ChristmasMovieInfo | null>
  >({});

  const inResult = step === totalQuestions;
  const featuredIds = useMemo(() => {
    if (!inResult || !draw || draw.status !== "ok") return [];
    return [draw.main.movie.imdb_id];
  }, [inResult, draw]);

  const stageRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }

    headingRef.current?.focus({ preventScroll: true });
    const stage = stageRef.current;
    if (!stage) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    stage.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }, [step]);

  useEffect(() => {
    if (featuredIds.length === 0) return;
    const missing = featuredIds.filter((id) => !(id in details));
    if (missing.length === 0) return;

    const controller = new AbortController();
    let cancelled = false;

    fetch(
      `/api/christmas-movies/details?ids=${encodeURIComponent(
        missing.join(","),
      )}&locale=${locale}`,
      { signal: controller.signal },
    )
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json() as Promise<{
          results?: Record<string, ChristmasMovieInfo | null>;
        }>;
      })
      .then((data) => {
        if (cancelled) return;
        setDetails((prev) => {
          const next = { ...prev };
          for (const id of missing) {
            next[id] = data.results?.[id] ?? null;
          }
          return next;
        });
      })
      .catch(() => {
        if (cancelled) return;
        setDetails((prev) => {
          const next = { ...prev };
          for (const id of missing) {
            next[id] = null;
          }
          return next;
        });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [featuredIds, locale, details]);

  function completeRound(fullAnswers: ChristmasAnswers) {
    const result = drawChristmasMovies(
      movies,
      fullAnswers,
      [],
      Math.random,
      0,
    );
    setAnswers(fullAnswers);
    setDraw(result);
    setSeenIds(result.seenIds);
    setDrawVersion((value) => value + 1);
    setStep(totalQuestions);
  }

  function handleSelect(
    questionId: ChristmasQuestionId,
    value: ChristmasAnswers[ChristmasQuestionId],
  ) {
    const nextAnswers = {
      ...answers,
      [questionId]: value,
    } as Partial<ChristmasAnswers>;
    setAnswers(nextAnswers);

    if (step < totalQuestions - 1) {
      setStep(step + 1);
      return;
    }

    const fullAnswers = getCompleteAnswers(nextAnswers, questionIds);
    if (fullAnswers) {
      completeRound(fullAnswers);
    }
  }

  function handleChange() {
    const fullAnswers = getCompleteAnswers(answers, questionIds);
    if (
      !fullAnswers ||
      !draw ||
      draw.status !== "ok" ||
      draw.roundComplete
    ) {
      return;
    }

    const result = drawChristmasMovies(
      movies,
      fullAnswers,
      seenIds,
      Math.random,
      0,
    );
    setDraw(result);
    setSeenIds(result.seenIds);
    setDrawVersion((value) => value + 1);
  }

  function handleBack() {
    if (step > 0) setStep(step - 1);
  }

  function handleReset() {
    setAnswers({});
    setDraw(null);
    setSeenIds([]);
    setDetails({});
    setDrawVersion((value) => value + 1);
    setStep(0);
  }

  const showResult = inResult && draw?.status === "ok";

  return (
    <div
      ref={stageRef}
      data-christmas-result={inResult ? "true" : undefined}
      className={cn(
        "scroll-mt-4 sm:scroll-mt-6",
        !showResult &&
          "overflow-hidden rounded-2xl border border-border bg-surface-1 shadow-xs",
      )}
    >
      <div className={cn(!showResult && "p-5 sm:p-8 lg:p-10")}>
        {!inResult && (
          <ProgressHeader
            copy={copy}
            current={step + 1}
            total={totalQuestions}
          />
        )}

        {!inResult && (() => {
          const question = questions[step];
          const headingId = `christmas-question-${question.id}`;

          return (
            <>
              <div
                key={question.id}
                className="mt-7 animate-in duration-200 ease-soft fade-in-0 slide-in-from-bottom-1 motion-reduce:animate-none"
              >
                <h2
                  ref={headingRef}
                  id={headingId}
                  tabIndex={-1}
                  className="font-title text-[26px] leading-[1.18] font-semibold tracking-[-0.03em] text-text outline-none sm:text-[34px]"
                >
                  {question.prompt}
                </h2>

                <div
                  role="group"
                  aria-labelledby={headingId}
                  className="mt-6 grid gap-2.5"
                >
                  {question.options.map((option, index) => {
                    const selected = answers[question.id] === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleSelect(question.id, option.value)}
                        className={cn(
                          "group relative flex min-h-14 w-full items-center gap-3.5 rounded-xl border px-4 py-3 text-left outline-none transition-[border-color,background-color,transform] duration-150 ease-soft focus-visible:ring-2 focus-visible:ring-brand-ring active:translate-y-px sm:min-h-[3.75rem] sm:px-5",
                          selected
                            ? "border-[color:var(--brand-ring)] bg-brand-soft"
                            : "border-border-subtle bg-surface-1 hover:border-border-strong hover:bg-surface-2 active:bg-surface-3",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "grid size-8 shrink-0 place-items-center rounded-full border text-[11px] font-medium tabular-nums transition-colors duration-150",
                            selected
                              ? "border-[color:var(--brand-ring)] bg-surface-1 text-brand"
                              : "border-border-subtle bg-surface-2 text-text-tertiary group-hover:border-border group-hover:text-text-secondary",
                          )}
                        >
                          {pad2(index + 1)}
                        </span>

                        <span className="min-w-0 flex-1 text-[15px] leading-snug font-medium tracking-[-0.01em] text-text sm:text-[16px]">
                          {option.label}
                        </span>

                        {selected ? (
                          <CheckIcon
                            aria-hidden
                            className="size-4 shrink-0 text-brand"
                          />
                        ) : (
                          <ArrowRightIcon
                            aria-hidden
                            className="size-4 shrink-0 text-text-quaternary transition-transform duration-150 ease-soft group-hover:translate-x-0.5 group-hover:text-text-secondary"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex min-h-10 items-center justify-between gap-4">
                {step > 0 ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleBack}
                    className="-ml-2 h-10 px-2 text-[12.5px] sm:h-8"
                  >
                    <ArrowLeftIcon />
                    {copy.quiz.previous}
                  </Button>
                ) : (
                  <span aria-hidden />
                )}

                <span className="text-[11.5px] tabular-nums text-text-quaternary">
                  {fill(copy.quiz.questionOf, {
                    current: step + 1,
                    total: totalQuestions,
                  })}
                </span>
              </div>
            </>
          );
        })()}

        {inResult && draw?.status === "ok" && (
          <>
            <p className="sr-only" aria-live="polite">
              {draw.main.movie.title}
            </p>

            {!draw.roundComplete && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-5">
              <Button
                variant="outline"
                size="lg"
                onClick={handleReset}
                className="h-10 px-3.5 sm:h-9"
              >
                <RotateCcwIcon />
                {copy.quiz.retry}
              </Button>
              {!draw.roundComplete && (
                <Button
                  size="lg"
                  onClick={handleChange}
                  className="h-10 px-4 sm:h-9"
                >
                  <ShuffleIcon />
                  {copy.quiz.change}
                </Button>
              )}
            </div>
            )}

            <div
              key={`main-${drawVersion}`}
              className="animate-in duration-200 ease-soft fade-in-0 slide-in-from-bottom-1 motion-reduce:animate-none"
            >
              <MainPickCard
                item={draw.main}
                locale={locale}
                copy={copy}
                headingRef={headingRef}
                info={details[draw.main.movie.imdb_id]}
              />
            </div>

            {draw.roundComplete && (
              <div
                role="status"
                className="mt-5 flex flex-col gap-4 rounded-xl border border-[color:var(--xmas-gold-line)] bg-[var(--xmas-gold-soft)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] leading-snug font-medium text-text">
                    {fill(copy.quiz.roundCompleteTitle, {
                      total: draw.poolSize,
                    })}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-text-tertiary">
                    {copy.quiz.roundCompleteBody}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Button
                    size="md"
                    onClick={handleReset}
                    className="h-10 px-3.5 sm:h-8"
                  >
                    <RotateCcwIcon />
                    {copy.quiz.reset}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

        {inResult && draw?.status === "exhausted" && (
          <div
            role="status"
            className="mt-8 flex flex-col items-center py-8 text-center"
          >
            <span className="grid size-12 place-items-center rounded-full border border-border-subtle bg-surface-2 text-text-tertiary">
              <FilmIcon aria-hidden className="size-5" />
            </span>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-4 font-title text-[24px] leading-tight font-semibold tracking-[-0.02em] text-text outline-none sm:text-[28px]"
            >
              {draw.poolSize === 0
                ? copy.quiz.emptyTitle
                : fill(copy.quiz.roundCompleteTitle, { total: draw.poolSize })}
            </h2>
            <p className="mt-2 max-w-[34ch] text-[13px] leading-relaxed text-text-tertiary">
              {draw.poolSize === 0
                ? copy.quiz.emptyBody
                : copy.quiz.roundCompleteBody}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <Button
                size="md"
                onClick={handleReset}
                className="h-10 px-3.5 sm:h-8"
              >
                <RotateCcwIcon />
                {copy.quiz.reset}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}