import cityData from "./city-data.json";

// ── Types ───────────────────────────────────────────────
export interface Stop {
  week: number;
  order: number;
  name: string;
  hiddenLetter: string;
  mapPieceId: string;
  clue: string;
}

export interface ProgressState {
  explorerCode: string;
  unlockedWeeks: number[]; // e.g. [1,2,3]
  lettersCollected: string[]; // decoy letters in order, e.g. ["O","C","E"]
}

export const CITY = cityData;
export const STOPS: Stop[] = cityData.stops as Stop[];
export const DECOY = cityData.finale.decoyWord; // "OCEAN" — safe to show
export const PALETTE = cityData.brand.palette;

// ── The AND-gate unlock check ───────────────────────────
// Two conditions must BOTH hold for a week to unlock:
//   1. Correct code: ExplorerCode + the hidden letter for that week
//   2. Movement logged for the week (checked server-side in real deployment;
//      here it's passed in as a boolean the host/Airtable confirms)
// Neither alone is sufficient — mirrors the physical mechanic.
export function checkUnlock(opts: {
  week: number;
  enteredCode: string; // what the user typed, e.g. "GIS042-O"
  explorerCode: string; // their real code, e.g. "GIS042"
  movementLogged: boolean;
  weekIsLive: boolean; // host flipped this week live
}): { ok: boolean; reason?: string } {
  const stop = STOPS.find((s) => s.week === opts.week);
  if (!stop) return { ok: false, reason: "Unknown week." };
  if (!opts.weekIsLive)
    return { ok: false, reason: "This week isn't live yet — hold tight." };

  const expected = `${opts.explorerCode}-${stop.hiddenLetter}`.toUpperCase();
  const got = opts.enteredCode.trim().toUpperCase();
  if (got !== expected)
    return { ok: false, reason: "That code doesn't match. Check your letter." };

  if (!opts.movementLogged)
    return {
      ok: false,
      reason: "You found the stop — now log this week's movement to unlock it.",
    };

  return { ok: true };
}

// ── Finale protection ───────────────────────────────────
// The website NEVER solves the anagram. This function exists ONLY to prove the
// guard is intentional: it always refuses. The answer reaches the Explorer via
// the mailed physical finale card, never through any client-readable path.
export function revealFinaleAnswer(): never {
  throw new Error(
    "Finale answer is physical-only by design. The website does not reveal it."
  );
}

// What the site MAY show at the finale: the decoy tension, nothing more.
export function finaleTease(letters: string[]): string {
  const shown = letters.join(" ");
  return `You've got: ${shown}. Looks like ${DECOY}, doesn't it?… Lay out your map and get yourself there. The last step happens out in the world, not here.`;
}

// ── Letter-slot display (builds the DECOY, never the answer) ─────
export function letterSlots(collected: string[]): string[] {
  // ordered decoy letters O C E A N with blanks for not-yet-collected
  return STOPS.map((s, i) => (collected[i] ? collected[i] : "_"));
}
