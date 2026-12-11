import { describe, expect, it } from "vitest";
import {
  bestAward,
  newAwards,
  nextTitle,
  qualifies,
  TITLES,
  type TitleAward,
  titleAbbreviation,
  titleName,
} from "../src/index.js";

const vcm = TITLES[0]!;
const vim = TITLES[2]!;

describe("titles", () => {
  it("needs an established player", () => {
    expect(qualifies(vcm, 3, { rating: 1750, games: 10, established: false })).toBe(false);
    expect(qualifies(vcm, 3, { rating: 1750, games: 30, established: true })).toBe(true);
  });

  it("awards the highest degree reached, once", () => {
    const awards = newAwards({ rating: 1850, games: 40, established: true }, []);
    expect(awards.map(titleAbbreviation)).toEqual(["VCM II"]);
    expect(newAwards({ rating: 1850, games: 41, established: true }, awards)).toEqual([]);
    expect(newAwards({ rating: 1910, games: 42, established: true }, awards).map(titleName)).toEqual([
      "Candidate Master I",
    ]);
  });

  it("keeps titles for life: a falling rating awards nothing and removes nothing", () => {
    const held: TitleAward[] = [{ title: "vcm", degree: 3, rating: 1710, games: 30 }];
    expect(newAwards({ rating: 1500, games: 31, established: true }, held)).toEqual([]);
    expect(bestAward(held)?.title).toBe("vcm");
  });

  it("needs norms for International Master and Grandmaster", () => {
    expect(qualifies(vim, 3, { rating: 2260, games: 100, established: true })).toBe(false);
    expect(qualifies(vim, 3, { rating: 2260, games: 100, established: true, norms: { vim: 1 } })).toBe(true);
    expect(qualifies(vim, 2, { rating: 2260, games: 100, established: true, norms: { vim: 1 } })).toBe(false);
    // A Grandmaster norm counts towards International Master.
    expect(qualifies(vim, 2, { rating: 2260, games: 100, established: true, norms: { vim: 1, vgm: 1 } })).toBe(true);
  });

  it("without norms, rating alone stops at Master I", () => {
    const awards = newAwards({ rating: 2600, games: 100, established: true }, []);
    expect(awards.map(titleAbbreviation)).toEqual(["VCM I", "VM I"]);
    expect(nextTitle(awards)).toEqual({ title: "vim", degree: 3, rating: 2200, normsNeeded: 1 });
  });

  it("names the best award and the next step", () => {
    expect(nextTitle([])).toEqual({ title: "vcm", degree: 3, rating: 1700, normsNeeded: 0 });
    const held: TitleAward[] = [
      { title: "vcm", degree: 1, rating: 1900, games: 50 },
      { title: "vm", degree: 3, rating: 2001, games: 60 },
    ];
    expect(titleName(bestAward(held)!)).toBe("Master III");
    expect(nextTitle(held)).toEqual({ title: "vm", degree: 2, rating: 2050, normsNeeded: 0 });
  });
});
