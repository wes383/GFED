/**
 * Award prestige tables.
 *
 * Wins are only comparable once both the body and the category are weighted:
 * a Palme d'Or and a Best Sound award from the same festival are not the same
 * evidence, and India's National Film Awards hand out 2,167 wins across 145
 * categories where the Academy hands out 1,912 across 36.
 */

export type AwardClass =
  | "top"
  | "second"
  | "director"
  | "screenplay"
  | "acting"
  | "intl"
  | "debut"
  | "audience"
  | "jury"
  | "critics"
  | "craft"
  | "other";

export const CLASS_WEIGHT: Record<AwardClass, number> = {
  top: 0.6,
  second: 0.42,
  director: 0.4,
  screenplay: 0.35,
  acting: 0.3,
  intl: 0.25,
  debut: 0.22,
  audience: 0.22,
  jury: 0.2,
  critics: 0.2,
  craft: 0.15,
  other: 0.1,
};

/** Category names the keyword rules get wrong. */
const OVERRIDES: Record<string, AwardClass> = {
  "Caméra d'Or": "debut",
  "Un Certain Regard Prize": "second",
  "FIPRESCI Prize": "critics",
  "FIPRESCI Prize (Discovery)": "critics",
  "FIPRESCI Prize (Special Presentations)": "critics",
  "Grand Prix (Best Film of the Year)": "top",
  "International Critics' Jury Prize": "critics",
  "International Journalists' Jury Prize": "critics",
  "NETPAC Prize": "critics",
  "Swiss Film Journalists' Jury Prize": "critics",
  "People's Choice Award": "audience",
  "People's Choice Award: Documentaries": "audience",
  "People's Choice Award: Midnight Madness": "audience",
  "International People's Choice Award": "audience",
  "Alfred Bauer Prize": "jury",
  "Silver Bear Grand Jury Prize": "second",
  "Silver Bear Jury Prize": "jury",
  "Marcello Mastroianni Award": "debut",
  "New Currents Award": "top",
  "New Currents Award (Debut)": "second",
  "Platform Prize": "second",
  "Zabaltegi-Tabakalera Award": "second",
  "Horizontes Latinos Award": "second",
  "Encounters Best Film": "second",
  "Big Screen Award": "jury",
  "NEXT Innovator Award": "jury",
  "Amplify Voices Award": "jury",
  "Kim Jiseok Award": "jury",
  "BIFF Mecenat Award": "jury",
  "Youth Jury Award": "jury",
  "Douglas Edwards Experimental/Independent Film Award": "jury",
  "Swiss-Italian Radio Prize": "jury",
  "Best Experimental Film": "jury",
  "Silver Leopard": "second",
  "Silver Sail": "second",
  "Silver Sail for Best Actor": "acting",
  "Silver Sail for Best Actress": "acting",
  "Silver Sail for Best Director": "director",
  "Silver Sail for Best First Feature": "debut",
  "Silver Sail for Best Original Screenplay": "screenplay",
  "Silver Sail for Best Performance": "acting",
  "Golden Leopard – Filmmakers of the Present": "second",
  "Special Jury Prize – Filmmakers of the Present": "jury",
  "Best Performance – Filmmakers of the Present": "acting",
  "Bronze Leopard": "other",
  "Best Fiction Film": "top",
  "Best Fiction Film (Gold)": "top",
  "Best Fiction Film (Silver)": "second",
  "Best Fiction Film (Bronze)": "other",
  "Second Best Feature Film": "second",
  "Second Prize": "second",
  "Third Prize": "other",
  "Best Non-Fiction Film": "debut",
  "Best Chinese Opera Film": "other",
  "Best Digital Film": "other",
  "Best Low-Budget Feature Film": "other",
  "Best War Fact Film": "other",
  "Best Co-production Feature Film": "other",
  "Prize for a Third World Production": "other",
  "Best Popular Film Providing Wholesome Entertainment": "other",
  "Best Film Providing Popular and Wholesome Entertainment": "other",
  "Best Art Design": "craft",
  "Best Action Direction": "craft",
  "Best Action Choreography": "craft",
  "Best Stunt Choreography": "craft",
  "Best Stunt Choreographer": "craft",
  "New Generation Award": "debut",
  "Best New Performer": "debut",
  "Best European Film": "top",
  "Best European Director": "director",
  "Best European Actor": "acting",
  "Best European Actress": "acting",
  "Best European Screenwriter": "screenplay",
  "Best European Composer": "craft",
  "Best European Editor": "craft",
  "Outstanding British Film": "top",
  "Best Canadian Feature Film": "top",
  "Best Canadian First Feature Film": "debut",
  "Best Canadian Discovery Award": "debut",
  "Best Asian Film": "top",
  "Best Asian Chinese Language Film": "top",
  "Best Ibero-American Film": "top",
  "Best Film from Mainland and Taiwan": "top",
  "Best Motion Picture": "top",
  "Best Theatrical Motion Picture": "top",
  "Unique and Artistic Production": "top",
  "Assistant Director": "craft",
  "Dance Direction": "craft",
  "Animated Effects in an Animated Production": "craft",
  "Character Animation in a Feature Production": "craft",
  "Character Design in a Feature Production": "craft",
  "Storyboarding in a Feature Production": "craft",
  "Editorial in a Feature Production": "craft",
  "Voice Acting in a Feature Production": "acting",
  "Best Cast": "acting",
  "Best Casting and Ensemble": "acting",
  "Best Young Performer": "acting",
  "Best Child Performer": "acting",
  "Best Action Movie": "critics",
  "Best Comedy": "critics",
  "Best Comedy Movie": "critics",
  "Best Sci-Fi/Horror Movie": "critics",
  "L'Œil d'or": "critics",
  "Best Popular Film": "audience",
  "Best Film Promoting International Understanding": "jury",
  "Un Certain Regard – Coup de cœur": "jury",
  "Un Certain Regard – First Look Prize": "jury",
  "Un Certain Regard – Freedom Prize": "jury",
  "Un Certain Regard – Intimacy Prize": "jury",
  "Un Certain Regard – Jury President's Prize": "jury",
  "Un Certain Regard – Jury Prize": "jury",
  "Un Certain Regard – Knockout Prize": "jury",
  "Un Certain Regard – New Voice Prize": "jury",
  "Un Certain Regard – Original Vision Prize": "jury",
  "Un Certain Regard – Poetry of Cinema Prize": "jury",
  "Un Certain Regard – Prize of Courage": "jury",
  "Un Certain Regard – Prize of Hope": "jury",
  "Un Certain Regard – Prize of Originality": "jury",
  "Un Certain Regard – Promising Future Prize": "jury",
  "Un Certain Regard – Special Jury Prize": "jury",
  "Un Certain Regard – Special Prize": "jury",
  "Un Certain Regard – Un Certain Talent Prize": "jury",
  "Un Certain Regard – Vision of the Future Prize": "jury",
  "Un Certain Regard – Youth Prize": "jury",
  "Best Family Film": "debut",
  "Best Special Family Film Award": "debut",
  "New Star of the Year – Actor": "debut",
  "New Star of the Year – Actress": "debut",
  "Outstanding Debut by a British Writer, Director or Producer": "debut",
  "Breakout Artist of the Year": "debut",
};

/** Ordered: the first match wins, so narrow rules come before broad ones. */
const RULES: [AwardClass, RegExp][] = [
  ["screenplay", /written/i],
  [
    "craft",
    /cinematograph|photograph|editing|music|score|song|sound|visual effects|special effects|art direction|art design|production design|costume|makeup|make-up|hairstyl|choreograph|stunt|lighting|set decoration|set construction|props|casting|technical|vfx|pyrotechnic|audiograph|lyric|singer|production supervision|action direction/i,
  ],
  ["acting", /actor|actress|performance|volpi|ensemble/i],
  ["director", /director|directing|direction/i],
  ["screenplay", /screenplay|writing|script|story|adapted|adaptation/i],
  ["other", /film on |providing|promoting|concerning|mass appeal/i],
  [
    "second",
    /grand prix|grand jury prize|jury grand prix|silver (lion|bear|leopard|shell|goblet|sail)|un certain regard|second (prize|best)/i,
  ],
  [
    "top",
    /best (picture|film|motion picture|feature film)\b|palme d'or|golden (lion|bear|leopard|shell|goblet|sail|horse)|grand prize|tiger award|picture of the year|film of the year|best \w+ feature film|feature film in /i,
  ],
  [
    "intl",
    /foreign|international|non-english|ibero|asian|world cinema|european film/i,
  ],
  [
    "debut",
    /documentary|non-fiction|animated|animation|short|children|child|youth|newcomer|debut|first (film|feature|work|time)|new director|new actor|new actress|revelation|discovery|promising|breakthrough|new talent|new currents/i,
  ],
  [
    "jury",
    /jury|special award|special prize|artistic contribution|achievement|innovator/i,
  ],
  ["critics", /fipresci|critics/i],
  ["audience", /people's choice|audience/i],
];

export function awardClass(category: string | null): AwardClass {
  if (!category) return "other";
  const override = OVERRIDES[category];
  if (override) return override;
  for (const [name, pattern] of RULES) {
    if (pattern.test(category)) return name;
  }
  return "other";
}

/** Editorial prestige of each awarding body, not its win count. */
export const BODY_WEIGHT: Record<string, number> = {
  oscar: 1.0,
  cannes_film_festival: 0.95,
  venice_film_festival: 0.85,
  berlin_film_festival: 0.8,
  golden_globes: 0.55,
  bafta: 0.55,
  european_film_awards: 0.55,
  golden_horse: 0.5,
  nsfc_awards: 0.45,
  nyfcc_awards: 0.45,
  fipresci_grand_prix: 0.3,
  hong_kong_film_awards: 0.42,
  japan_academy_prize: 0.42,
  lafca_awards: 0.4,
  cesar_awards_feature: 0.4,
  david_di_donatello: 0.4,
  goya_awards: 0.38,
  german_film_awards: 0.38,
  blue_dragon_film_awards: 0.38,
  locarno_film_festival: 0.38,
  san_sebastian_film_festival: 0.38,
  karlovy_vary_film_festival: 0.38,
  sundance_film_festival: 0.38,
  golden_rooster_awards: 0.35,
  ariel_awards: 0.32,
  independent_spirit_awards: 0.32,
  india_national_film_awards: 0.32,
  tiff_film_award: 0.32,
  shanghai_international_film_festival: 0.32,
  dga_awards: 0.32,
  pga_awards: 0.32,
  critics_choice_awards: 0.32,
  asian_film_awards: 0.3,
  sag_awards: 0.3,
  annie_awards: 0.3,
  busan_international_film_festival: 0.28,
  iffr_rotterdam_award: 0.28,
  wga_awards: 0.28,
};

export const UNKNOWN_BODY_WEIGHT = 0.2;

export function bodyWeight(slug: string) {
  return BODY_WEIGHT[slug] ?? UNKNOWN_BODY_WEIGHT;
}
