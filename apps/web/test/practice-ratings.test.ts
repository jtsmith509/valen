import { AI_LEVEL_RATINGS } from "@valen/rating";
import { describe, expect, it } from "vitest";
import {
  type MatchView,
  memoryStore,
  PENDING_KEY,
  PracticeRatings,
  RECORD_KEY,
  STALE_MS,
  scoreOf,
  unratedReason,
} from "../src/rating/practice";

const RULES = "micro-ramp@0.3.0";
const match = (over: Partial<MatchView> = {}): MatchView => ({
  id: "m1",
  opponent: "club",
  rules: RULES,
  started: false,
  score: null,
  ...over,
});

describe("practice ratings", () => {
  it("rate a finished match once, against the level's fixed rating", () => {
    const store = memoryStore();
    const r = new PracticeRatings(store, RULES);
    r.observe(match({ started: true }));
    expect(store.getItem(PENDING_KEY)).not.toBeNull();
    r.observe(match({ started: true, score: 1, reason: "time" }));
    r.observe(match({ started: true, score: 1, reason: "time" }));
    expect(r.record.games).toBe(1);
    expect(r.record.rating).toBe(1220); // Club is 1200, K 40, even odds
    expect(r.outcome("m1")?.entry?.opponentRating).toBe(AI_LEVEL_RATINGS.club);
    expect(store.getItem(PENDING_KEY)).toBeNull();
  });

  it("keep the record across page loads", () => {
    const store = memoryStore();
    new PracticeRatings(store, RULES).observe(match({ started: true, score: 0 }));
    expect(new PracticeRatings(store, RULES).record.games).toBe(1);
  });

  it("count a started match that was left as a loss", () => {
    const store = memoryStore();
    const r = new PracticeRatings(store, RULES);
    r.observe(match({ started: true }));
    r.observe(match({ id: "m2" })); // a new match before m1 finished
    expect(r.record.losses).toBe(1);
    expect(r.forfeit?.entry?.reason).toBe("abandoned");
    expect(store.getItem(PENDING_KEY)).toBeNull();
  });

  it("count a match left by reloading the page as a loss on the next load", () => {
    const store = memoryStore();
    new PracticeRatings(store, RULES, undefined, "tab1").observe(match({ started: true }));
    const after = new PracticeRatings(store, RULES, undefined, "tab1");
    after.observe(match({ id: "fresh" }));
    expect(after.record.losses).toBe(1);
  });

  it("do not count a match left before play started", () => {
    const store = memoryStore();
    const r = new PracticeRatings(store, RULES);
    r.observe(match());
    r.observe(match({ id: "m2" }));
    expect(r.record.games).toBe(0);
  });

  it("leave other rules and two panels unrated", () => {
    const store = memoryStore();
    const r = new PracticeRatings(store, RULES);
    r.observe(match({ rules: "duo@0.2.0", started: true, score: 1 }));
    expect(r.record.games).toBe(0);
    expect(unratedReason({ opponent: "club", rules: "micro@0.1.0" }, RULES)).toMatch(/default rules/);
    expect(unratedReason({ opponent: "defender", rules: RULES }, RULES)).toMatch(/no rating/);
    expect(unratedReason({ opponent: "club", rules: RULES }, RULES)).toBeNull();
  });

  it("start afresh from a corrupted save or on reset", () => {
    const store = memoryStore();
    store.setItem(RECORD_KEY, "{not json");
    const r = new PracticeRatings(store, RULES);
    expect(r.record.rating).toBe(1200);
    r.observe(match({ started: true, score: 1 }));
    r.reset();
    expect(r.record.games).toBe(0);
    expect(new PracticeRatings(store, RULES).record.games).toBe(0);
  });

  it("do not re-rate the finished match on screen after a reset (Codex review)", () => {
    const store = memoryStore();
    const r = new PracticeRatings(store, RULES);
    r.observe(match({ started: true, score: 0 }));
    r.reset();
    r.observe(match({ started: true, score: 0 }));
    expect(r.record.games).toBe(0);
  });

  it("leave a match in progress during a reset out of the new record, without a forfeit", () => {
    const store = memoryStore();
    const r = new PracticeRatings(store, RULES);
    r.observe(match({ started: true }));
    r.reset();
    r.observe(match({ started: true }));
    r.observe(match({ started: true, score: 1 }));
    r.observe(match({ id: "m2" }));
    expect(r.record.games).toBe(0);
    r.observe(match({ id: "m2", started: true, score: 1 }));
    expect(r.record.games).toBe(1);
  });

  it("keep adding up results when the store refuses writes (Codex review)", () => {
    const full = { ...memoryStore(), setItem: () => { throw new Error("quota"); } };
    const r = new PracticeRatings(full, RULES);
    r.observe(match({ id: "a", started: true, score: 1 }));
    r.observe(match({ id: "b", started: true, score: 1 }));
    expect(r.record.games).toBe(2);
    expect(r.record.rating).toBeGreaterThan(1220);
  });

  it("never forfeit another open tab's live match (Codex review)", () => {
    const store = memoryStore();
    let t = 0;
    const clock = () => new Date(t);
    const a = new PracticeRatings(store, RULES, clock, "a");
    const b = new PracticeRatings(store, RULES, clock, "b");
    a.observe(match({ id: "ma", started: true }));
    b.observe(match({ id: "mb" }));
    t = STALE_MS - 1;
    b.observe(match({ id: "mb" }));
    a.observe(match({ id: "ma", started: true, score: 1 }));
    expect(a.record.games).toBe(1);
    expect(a.record.wins).toBe(1);
    expect(b.forfeit).toBeNull();
  });

  it("keep a hidden tab's match alive with heartbeats, and count a closed tab's match as left", () => {
    const store = memoryStore();
    let t = 0;
    const clock = () => new Date(t);
    const a = new PracticeRatings(store, RULES, clock, "a");
    const b = new PracticeRatings(store, RULES, clock, "b");
    a.observe(match({ id: "ma", started: true }));
    t = STALE_MS - 1000;
    a.heartbeat();
    t = STALE_MS + 1000;
    b.observe(match({ id: "mb" }));
    expect(b.record.games).toBe(0);
    t += STALE_MS + 1;
    b.observe(match({ id: "mb" }));
    expect(b.record.losses).toBe(1);
    expect(b.forfeit?.entry?.id).toBe("ma");
  });

  it("maps winners to scores", () => {
    expect(scoreOf(0)).toBe(1);
    expect(scoreOf(1)).toBe(0);
    expect(scoreOf(null)).toBe(0.5);
  });
});
