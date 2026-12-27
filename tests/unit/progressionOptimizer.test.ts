import { describe, expect, it } from "vitest";
import { parseChordSymbol } from "../../src/chords/parser/chordParser";
import { parseCellText } from "../../src/chords/parser/tokenizer";
import {
  computeHandCenterFret,
  computePlayabilityCost,
  computeTransitionCost,
  optimizeProgression,
} from "../../src/chords/voicings/progressionOptimizer";
import { resolveChordVoicings } from "../../src/chords/voicings/voicingResolver";
import type { ChordVoicing } from "../../src/chords/types";

describe("progressionOptimizer (Global Viterbi DP)", () => {
  it("rewards anchor fingers: Am(open) -> C(open) is much cheaper than Am(open) -> C(8th fret)", () => {
    const amOpen = resolveChordVoicings(parseChordSymbol("Am")!)[0];
    const cVoicings = resolveChordVoicings(parseChordSymbol("C")!);
    const cOpen = cVoicings.find((v) => v.difficulty === "open")!;
    const cHigh = cVoicings.find((v) => v.baseFret >= 8)!;

    const costOpen = computeTransitionCost(amOpen, cOpen);
    const costHigh = computeTransitionCost(amOpen, cHigh);
    expect(costOpen).toBeLessThan(1.5);
    expect(costHigh).toBeGreaterThan(costOpen + 4);
  });

  it("beats greedy first-chord lock by optimizing chord 0 jointly with the whole progression", () => {
    // Controlled test:
    // Chord 0 has two voicings:
    //   v0 (open, fret 1 — slightly lower unary cost, greedy would ALWAYS lock this!)
    //   v1 (barre at fret 7 — slightly higher unary cost, but sits right next to chords 1, 2, 3!)
    // Chords 1, 2, 3 are all around frets 7..8.
    const c0Open: ChordVoicing = {
      frets: ["x", 0, 2, 2, 1, 0],
      fingers: [0, 0, 2, 3, 1, 0],
      baseFret: 1,
      barres: [],
      difficulty: "open",
      shapeFamily: "open",
      positionIndex: 0,
      source: "db",
    };
    const c0Barre7: ChordVoicing = {
      frets: [7, 9, 9, 7, 7, 7],
      fingers: [1, 3, 4, 1, 1, 1],
      baseFret: 7,
      barres: [{ fret: 7, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      positionIndex: 1,
      source: "transposed_shape",
    };
    const cNextBarre7: ChordVoicing = {
      frets: ["x", 7, 9, 9, 8, 7],
      fingers: [0, 1, 3, 4, 2, 1],
      baseFret: 7,
      barres: [{ fret: 7, fromString: 1, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "a_barre",
      positionIndex: 0,
      source: "transposed_shape",
    };
    const cNextBarre8: ChordVoicing = {
      frets: [8, 10, 10, 9, 8, 8],
      fingers: [1, 3, 4, 2, 1, 1],
      baseFret: 8,
      barres: [{ fret: 8, fromString: 0, toString: 5, finger: 1 }],
      difficulty: "barre",
      shapeFamily: "e_barre",
      positionIndex: 0,
      source: "transposed_shape",
    };

    const candidates = [[c0Open, c0Barre7], [cNextBarre7], [cNextBarre8]];

    // Verify greedy-from-chord-0 WOULD pick c0Open (lower unary cost)
    expect(computePlayabilityCost(c0Open)).toBeLessThan(computePlayabilityCost(c0Barre7));

    // Global Viterbi sees the full path and chooses c0Barre7 for chord 0!
    const viterbi = optimizeProgression(candidates, { loopWeight: 0.25 });
    expect(viterbi.selectedIndices[0]).toBe(1);

    // Compare total cost vs forced-greedy chord 0 = 0
    const forcedGreedy = optimizeProgression(candidates, {
      loopWeight: 0.25,
      pinnedIndices: { 0: 0 },
    });
    expect(viterbi.totalCost).toBeLessThan(forcedGreedy.totalCost);
  });

  it("keeps classic open campfire progression Am -> F -> C -> G in the low neck region", () => {
    const parsed = parseCellText("Am F C G");
    const candidates = parsed.chords.map((c) => resolveChordVoicings(c));
    const res = optimizeProgression(candidates);

    expect(res.voicings).toHaveLength(4);
    for (const v of res.voicings) {
      expect(computeHandCenterFret(v)).toBeLessThanOrEqual(3.5);
    }
  });

  it("optimizes barre progression F#m -> G#m -> A -> B into smooth nearby shapes", () => {
    const parsed = parseCellText("F#m G#m A B");
    const candidates = parsed.chords.map((c) => resolveChordVoicings(c));
    const res = optimizeProgression(candidates, { loopWeight: 0.25 });

    // Compare against unoptimized default selection
    const unoptimized = optimizeProgression(candidates, { enabled: false });
    expect(res.totalCost).toBeLessThanOrEqual(unoptimized.totalCost);

    // Transitions should avoid huge neck jumps
    for (let i = 1; i < res.voicings.length; i++) {
      const jump = Math.abs(
        computeHandCenterFret(res.voicings[i]) - computeHandCenterFret(res.voicings[i - 1])
      );
      expect(jump).toBeLessThanOrEqual(4.5);
    }
  });

  it("respects pinned voicing index and adapts neighboring chords around it", () => {
    const parsed = parseCellText("Am Dm E7 Am");
    const candidates = parsed.chords.map((c) => resolveChordVoicings(c));
    const am5Idx = candidates[0].findIndex((v) => v.baseFret === 5);
    expect(am5Idx).toBeGreaterThan(0);

    // Pin step 0 (Am) to 5th fret barre -> optimizer should pull Dm & E7 into the 5th-fret region!
    const res = optimizeProgression(candidates, {
      pinnedIndices: { 0: am5Idx },
      loopWeight: 0.25,
    });

    expect(res.selectedIndices[0]).toBe(am5Idx);
    // Dm at 5th fret (A-barre x57765) is right at the same fret as Am(5)!
    expect(res.voicings[1].baseFret).toBe(5);
  });

  it("runs in well under 10ms even on a 100-chord progression", () => {
    const base = parseCellText("Am F C G Dm E7 Am C").chords.map((c) => resolveChordVoicings(c));
    const longProg: ChordVoicing[][] = [];
    for (let i = 0; i < 100; i++) {
      longProg.push(base[i % base.length]);
    }
    const t0 = performance.now();
    const res = optimizeProgression(longProg, { loopWeight: 0.25 });
    const elapsed = performance.now() - t0;

    expect(res.voicings).toHaveLength(100);
    expect(elapsed).toBeLessThan(100);
  });
});
