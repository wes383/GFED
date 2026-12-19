import {
  DEBUT_SNAPSHOT,
  formatDebutScore,
  localizeDebutTitle,
  localizeDirectorNames,
  type DebutEntry,
  type DebutEntryDirector,
  type DebutListId,
} from "@/lib/debuts";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/prefs";
import type { DebutCareer } from "./DebutCareer";
import DebutRankingTabsClient, {
  DebutRankingRow,
  type DebutRankRow,
  type DebutRankTab,
  type DebutRankingUi,
} from "./DebutRankingTabs";

interface Props {
  id: DebutListId;
  t: Dictionary;
  locale: Locale;
}

const SECOND_LISTS: DebutListId[] = ["secondAudience", "secondHonours"];

function primaryScore(entry: DebutEntry, id: DebutListId): number | null {
  switch (id) {
    case "debutAudience":
    case "singleAudience":
    case "animationAudience":
    case "documentaryAudience":
      return entry.audience;
    case "debutHonours":
    case "singleHonours":
    case "animationHonours":
    case "documentaryHonours":
      return entry.acclaim;
    case "longAudience":
    case "animationLongAudience":
    case "documentaryLongAudience":
      return entry.career.audience.avg;
    case "longHonours":
    case "animationLongHonours":
    case "documentaryLongHonours":
      return entry.career.acclaim.avgZero ?? null;
    case "secondAudience":
      return entry.career.audience.peak?.score ?? null;
    case "secondHonours":
      return entry.career.acclaim.peak?.score ?? null;
    case "lastAudience":
      return entry.audience;
    case "lastHonours":
      return entry.acclaim;
  }
}

function rankingUi(t: Dictionary): DebutRankingUi {
  return {
    tabsLabel: t.topics.ranking.tabsLabel,
    viewAll: t.topics.ranking.viewAll,
    close: t.topics.ranking.close,
    expand: t.topics.ranking.expand,
    collapse: t.topics.ranking.collapse,
    career: t.topics.ranking.career,
    careerCount: t.topics.ranking.careerCount,
    audience: t.topics.ranking.audience,
    acclaim: t.topics.ranking.acclaim,
    film: t.topics.ranking.film,
    year: t.topics.ranking.year,
    avg: t.topics.ranking.avg,
    careerLabel: t.topics.ranking.careerLabel,
    coDirectedDebut: t.topics.ranking.coDirectedDebut,
    viewDetails: t.topics.ranking.viewDetails,
    withCoDirector: t.topics.ranking.withCoDirector,
    chooseDirector: t.topics.ranking.chooseDirector,
    animationCurveScope: t.topics.ranking.animationCurveScope,
    documentaryCurveScope: t.topics.ranking.documentaryCurveScope,
  };
}

export default function DebutRanking({ id, t, locale }: Props) {
  const entries = DEBUT_SNAPSHOT.lists[id];
  const meta = t.topics.lists[id];
  const ui = rankingUi(t);

  return (
    <section className="my-9">
      <header className="border-b border-border-subtle pb-2.5">
        <h3 className="eyebrow">{meta.title}</h3>
      </header>
      <p className="mt-2.5 text-[12px] leading-relaxed text-text-tertiary">
        {meta.note}
      </p>

      <ol className="mt-3">
        {entries.map((entry) => (
          <DebutRankingRow
            key={`${id}-${entry.tconst}-${entry.directors.map((director) => director.directorId).join("_")}`}
            row={buildRow(entry, id, locale, ui.coDirectedDebut)}
            ui={ui}
          />
        ))}
      </ol>
    </section>
  );
}

function localizeEntryDirectorName(
  member: DebutEntryDirector,
  locale: Locale,
): string | null {
  if (!member.directorName) return null;
  if (locale !== "zh") return member.directorName;
  return (
    DEBUT_SNAPSHOT.people?.[member.directorId]?.nameZh?.trim() ||
    member.directorName
  );
}

function buildCareer(member: DebutEntryDirector, locale: Locale): DebutCareer {
  const points = member.films.map((tconst) => {
    const film = DEBUT_SNAPSHOT.films[tconst];
    return {
      tconst,
      title: localizeDebutTitle(film, film?.title ?? "—", locale),
      year: film?.year ?? null,
      audience: film?.audience ?? null,
      acclaim: film?.acclaim ?? null,
    };
  });

  return {
    total: member.filmCount,
    rated: points.length,
    audienceAvg: member.career.audience.avg,
    acclaimAvg: member.career.acclaim.avgZero ?? null,
    points,
  };
}

function buildRow(
  entry: DebutEntry,
  id: DebutListId,
  locale: Locale,
  coDirectedDebutLabel: string,
): DebutRankRow {
  const names = localizeDirectorNames(entry, locale);
  const debutCount = entry.coDirectedDebut
    ? entry.debutDirectorCount ?? names.length
    : names.length;
  const directorLabel = names.slice(0, debutCount).join(" / ") || null;
  const coDirectorLabel = names.slice(debutCount).join(" / ") || null;
  const careers = entry.directors.map((member) => ({
    directorId: member.directorId,
    directorName: localizeEntryDirectorName(member, locale),
    career: buildCareer(member, locale),
  }));
  const isDirectorList =
    id === "longAudience" ||
    id === "longHonours" ||
    id === "animationLongAudience" ||
    id === "animationLongHonours" ||
    id === "documentaryLongAudience" ||
    id === "documentaryLongHonours";
  // The second-film tables rank the second film itself, not the debut.
  const peak =
    id === "secondAudience"
      ? entry.career.audience.peak
      : id === "secondHonours"
        ? entry.career.acclaim.peak
        : null;
  const peakFilm = peak ? DEBUT_SNAPSHOT.films[peak.tconst] : null;
  const tconst = peak?.tconst ?? entry.tconst;
  const title = localizeDebutTitle(
    DEBUT_SNAPSHOT.films[tconst],
    peakFilm?.title ?? entry.title,
    locale,
  );
  const year = peakFilm?.year ?? entry.year;

  const careerScope =
    id === "animationLongAudience" || id === "animationLongHonours"
      ? "animation"
      : id === "documentaryLongAudience" || id === "documentaryLongHonours"
        ? "documentary"
        : null;

  return {
    id: `${id}-${entry.tconst}-${entry.directors.map((director) => director.directorId).join("_")}`,
    rank: entry.rank,
    kind: isDirectorList ? "director" : "film",
    tconst,
    title: isDirectorList ? directorLabel ?? "—" : title,
    year: isDirectorList ? null : year,
    directorName: directorLabel,
    coDirectorName: isDirectorList ? null : coDirectorLabel,
    note: !isDirectorList && entry.coDirectedDebut ? coDirectedDebutLabel : null,
    score: formatDebutScore(primaryScore(entry, id)),
    careerScope,
    careers,
  };
}

function tabLabel(id: DebutListId, t: Dictionary) {
  if (id.endsWith("Audience")) return t.topics.ranking.audienceTab;
  return t.topics.ranking.acclaimTab;
}

export function DebutRankingTabs({
  ids,
  t,
  locale,
}: {
  ids: DebutListId[];
  t: Dictionary;
  locale: Locale;
}) {
  const tabs: DebutRankTab[] = ids.map((id) => ({
    id,
    label: tabLabel(id, t),
    title: t.topics.lists[id].title,
    note: t.topics.lists[id].note,
    rows: DEBUT_SNAPSHOT.lists[id].map((entry) =>
      buildRow(entry, id, locale, t.topics.ranking.coDirectedDebut),
    ),
  }));

  return <DebutRankingTabsClient tabs={tabs} ui={rankingUi(t)} />;
}
