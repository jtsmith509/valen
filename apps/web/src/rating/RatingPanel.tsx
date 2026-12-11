import { AI_PROFILES } from "@valen/ai";
import {
  bestAward,
  isProvisional,
  nextTitle,
  type RatingRecord,
  systemOf,
  type TitleAward,
  titleName,
} from "@valen/rating";
import { useState } from "react";

/** "Practice Candidate Master III": titles from the AI pool are practice titles, never competitive ones. */
export const practiceTitle = (a: Pick<TitleAward, "title" | "degree">): string => `Practice ${titleName(a)}`;

export const shownRating = (r: number): string => String(Math.round(r));

/** "+12", "−8", "±0". */
export function signedChange(delta: number): string {
  const d = Math.round(delta);
  return d > 0 ? `+${d}` : d < 0 ? `−${-d}` : "±0";
}

const levelLabel = (id: string) => AI_PROFILES.find((p) => p.id === id)?.label ?? id;
const RESULT_WORD = { 1: "Won", 0.5: "Drew", 0: "Lost" } as const;

/** The practice rating section of Settings. */
export function RatingPanel({ record, onReset }: { record: RatingRecord; onReset: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const system = systemOf(record);
  const provisional = isProvisional(record);
  const best = bestAward(record.titles);
  const next = nextTitle(record.titles);
  const recent = record.history.slice(-5).reverse();
  return (
    <section className="rating-panel" aria-label="Practice rating">
      <h3>Practice rating</h3>
      <p className="rating-big">
        {shownRating(record.rating)}
        {provisional && <span className="rating-tag">provisional</span>}
      </p>
      <p className="settings-note">
        {record.games === 0
          ? "Finish a one-panel match on the default rules to get rated. "
          : `${record.games} rated ${record.games === 1 ? "game" : "games"}: ${record.wins} won, ${record.draws} drawn, ${record.losses} lost. Peak ${shownRating(record.peak)}. `}
        {best ? `Title: ${practiceTitle(best)}. ` : ""}
        {next &&
          next.normsNeeded === 0 &&
          `Next title: ${practiceTitle(next)} at ${next.rating}${provisional ? ` (after ${system.provisionalGames} games)` : ""}.`}
      </p>
      <p className="settings-note">
        Games against the computer count only here, never towards a competitive rating. Upsets move it further than
        chess ratings do. Leaving a rated match once it has started counts as a loss. Kept in this browser only.
      </p>
      {recent.length > 0 && (
        <ol className="rating-history">
          {recent.map((e) => (
            <li key={e.id}>
              {e.reason === "abandoned" ? "Left" : RESULT_WORD[e.score]} vs {levelLabel(e.opponent)} ({e.opponentRating}
              ): {shownRating(e.after)} <span className="dim">{signedChange(e.after - e.before)}</span>
            </li>
          ))}
        </ol>
      )}
      {record.games > 0 && (
        <button
          type="button"
          className={confirming ? "solid" : ""}
          onClick={() => {
            if (confirming) {
              onReset();
              setConfirming(false);
            } else setConfirming(true);
          }}
          onBlur={() => setConfirming(false)}
        >
          {confirming ? "Tap again to reset the practice rating" : "Reset practice rating"}
        </button>
      )}
    </section>
  );
}
