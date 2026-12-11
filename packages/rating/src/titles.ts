/**
 * Lifetime titles and degrees (spec §24). Each title has three degrees: III is the entry, I the highest.
 * A degree, once awarded, is permanent even if the rating later falls. Thresholds are provisional.
 */

export type Degree = 3 | 2 | 1;

export interface TitleDef {
  readonly id: string;
  readonly name: string;
  readonly abbreviation: string;
  /** Rating needed for degree III, II and I, in that order. */
  readonly ratings: readonly [number, number, number];
  /** Whether the title also needs norms: degree III one, II two, I three (spec §24). */
  readonly needsNorms: boolean;
}

/** Lowest title first. */
export const TITLES: readonly TitleDef[] = [
  { id: "vcm", name: "Candidate Master", abbreviation: "VCM", ratings: [1700, 1800, 1900], needsNorms: false },
  { id: "vm", name: "Master", abbreviation: "VM", ratings: [2000, 2050, 2100], needsNorms: false },
  { id: "vim", name: "International Master", abbreviation: "VIM", ratings: [2200, 2250, 2300], needsNorms: true },
  { id: "vgm", name: "Grandmaster", abbreviation: "VGM", ratings: [2350, 2400, 2450], needsNorms: true },
];

const DEGREES: readonly Degree[] = [3, 2, 1];
const ROMAN: Record<Degree, string> = { 3: "III", 2: "II", 1: "I" };

export interface TitleAward {
  readonly title: string;
  readonly degree: Degree;
  /** Rating at the moment of the award. */
  readonly rating: number;
  /** Rated games played when it was awarded. */
  readonly games: number;
}

/** What a player has done that titles are judged on. */
export interface TitleStanding {
  /** Rating after the latest rated game (titles are earned by reaching a rating, then kept). */
  readonly rating: number;
  readonly games: number;
  /** Established: past the provisional period. Titles need it (spec: minimum established-game requirement). */
  readonly established: boolean;
  /** Valid norms by title id. A Grandmaster norm also counts towards International Master (spec §25). */
  readonly norms?: Readonly<Record<string, number>>;
}

function normsFor(title: TitleDef, norms: Readonly<Record<string, number>> = {}): number {
  // Higher-title norms satisfy lower-title norm requirements.
  const idx = TITLES.indexOf(title);
  return TITLES.slice(idx).reduce((sum, t) => sum + (t.needsNorms ? (norms[t.id] ?? 0) : 0), 0);
}

/** Whether the standing qualifies for this degree right now. */
export function qualifies(title: TitleDef, degree: Degree, standing: TitleStanding): boolean {
  if (!standing.established) return false;
  if (standing.rating < title.ratings[DEGREES.indexOf(degree)]!) return false;
  return !title.needsNorms || normsFor(title, standing.norms) >= 4 - degree;
}

/** Awards newly earned by this standing that are not already held. Lowest first. */
export function newAwards(standing: TitleStanding, held: readonly TitleAward[]): TitleAward[] {
  const out: TitleAward[] = [];
  for (const title of TITLES) {
    for (const degree of DEGREES) {
      if (held.some((a) => a.title === title.id && a.degree <= degree)) continue;
      if (out.some((a) => a.title === title.id && a.degree <= degree)) continue;
      if (qualifies(title, degree, standing)) {
        // Earning degree II at once also skips III: keep only the highest degree reached per title.
        const lower = out.findIndex((a) => a.title === title.id);
        const award = { title: title.id, degree, rating: standing.rating, games: standing.games };
        if (lower >= 0) out[lower] = award;
        else out.push(award);
      }
    }
  }
  return out;
}

/** The highest award held: highest title, then highest degree (lowest number). */
export function bestAward(held: readonly TitleAward[]): TitleAward | null {
  let best: TitleAward | null = null;
  for (const a of held) {
    if (!best) {
      best = a;
      continue;
    }
    const ta = TITLES.findIndex((t) => t.id === a.title);
    const tb = TITLES.findIndex((t) => t.id === best!.title);
    if (ta > tb || (ta === tb && a.degree < best.degree)) best = a;
  }
  return best;
}

export function titleDef(id: string): TitleDef | undefined {
  return TITLES.find((t) => t.id === id);
}

/** "Candidate Master III". */
export function titleName(award: Pick<TitleAward, "title" | "degree">): string {
  return `${titleDef(award.title)?.name ?? award.title} ${ROMAN[award.degree]}`;
}

/** "VCM III". */
export function titleAbbreviation(award: Pick<TitleAward, "title" | "degree">): string {
  return `${titleDef(award.title)?.abbreviation ?? award.title.toUpperCase()} ${ROMAN[award.degree]}`;
}

export interface NextTitle {
  readonly title: string;
  readonly degree: Degree;
  readonly rating: number;
  /** Norms still needed (0 for titles without norms). */
  readonly normsNeeded: number;
}

/** The next degree above everything held (by rating threshold), or null at the top. */
export function nextTitle(held: readonly TitleAward[], norms?: Readonly<Record<string, number>>): NextTitle | null {
  for (const title of TITLES) {
    for (const degree of DEGREES) {
      if (held.some((a) => a.title === title.id && a.degree <= degree)) continue;
      const need = title.needsNorms ? Math.max(0, 4 - degree - normsFor(title, norms)) : 0;
      return { title: title.id, degree, rating: title.ratings[DEGREES.indexOf(degree)]!, normsNeeded: need };
    }
  }
  return null;
}
