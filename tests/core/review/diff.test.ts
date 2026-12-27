import { computeLineDiff } from "@core/review/diff";
import { describe, expect, it } from "vitest";

describe("computeLineDiff", () => {
  it("marks all lines as added when currentText is empty (new file)", () => {
    const res = computeLineDiff("", "a: 1\nb: 2\n");
    expect(res.isIdentical).toBe(false);
    expect(res.added).toBe(2);
    expect(res.removed).toBe(0);
    expect(res.lines).toEqual([
      { kind: "added", text: "a: 1", oldLineNumber: null, newLineNumber: 1 },
      { kind: "added", text: "b: 2", oldLineNumber: null, newLineNumber: 2 },
    ]);
  });

  it("reports isIdentical when contents match (ignoring CRLF vs LF)", () => {
    const res = computeLineDiff("a: 1\r\nb: 2\r\n", "a: 1\nb: 2\n");
    expect(res.isIdentical).toBe(true);
    expect(res.added).toBe(0);
    expect(res.removed).toBe(0);
    expect(res.unchanged).toBe(2);
  });

  it("computes minimal removed and added lines with accurate line numbers", () => {
    const res = computeLineDiff(
      "a: 1\nfee: 50\nc: 3\n",
      "a: 1\nfee: 100\nc: 3\nd: 4\n",
    );
    expect(res.isIdentical).toBe(false);
    expect(res.unchanged).toBe(2);
    expect(res.removed).toBe(1);
    expect(res.added).toBe(2);
    expect(res.lines).toEqual([
      { kind: "unchanged", text: "a: 1", oldLineNumber: 1, newLineNumber: 1 },
      {
        kind: "removed",
        text: "fee: 50",
        oldLineNumber: 2,
        newLineNumber: null,
      },
      {
        kind: "added",
        text: "fee: 100",
        oldLineNumber: null,
        newLineNumber: 2,
      },
      { kind: "unchanged", text: "c: 3", oldLineNumber: 3, newLineNumber: 3 },
      { kind: "added", text: "d: 4", oldLineNumber: null, newLineNumber: 4 },
    ]);
  });

  it("handles empty inputs and full deletion cleanly", () => {
    const bothEmpty = computeLineDiff("", "");
    expect(bothEmpty).toEqual({
      lines: [],
      added: 0,
      removed: 0,
      unchanged: 0,
      isIdentical: true,
    });

    const deleted = computeLineDiff("a: 1\nb: 2\n", "");
    expect(deleted.isIdentical).toBe(false);
    expect(deleted.removed).toBe(2);
    expect(deleted.added).toBe(0);
    expect(deleted.lines).toEqual([
      { kind: "removed", text: "a: 1", oldLineNumber: 1, newLineNumber: null },
      { kind: "removed", text: "b: 2", oldLineNumber: 2, newLineNumber: null },
    ]);
  });

  it("preserves accurate suffix line numbers when middle lines are removed", () => {
    const res = computeLineDiff("head\nmid\ntail\n", "head\ntail\n");
    expect(res.lines).toEqual([
      { kind: "unchanged", text: "head", oldLineNumber: 1, newLineNumber: 1 },
      { kind: "removed", text: "mid", oldLineNumber: 2, newLineNumber: null },
      { kind: "unchanged", text: "tail", oldLineNumber: 3, newLineNumber: 2 },
    ]);
  });

  it("falls back cleanly when middle window exceeds DP cell budget", () => {
    const oldText = Array.from({ length: 1500 }, (_, i) => `old-${i}`).join(
      "\n",
    );
    const newText = Array.from({ length: 1500 }, (_, i) => `new-${i}`).join(
      "\n",
    );
    const res = computeLineDiff(
      `same\n${oldText}\nend`,
      `same\n${newText}\nend`,
    );
    expect(res.isIdentical).toBe(false);
    expect(res.unchanged).toBe(2);
    expect(res.removed).toBe(1500);
    expect(res.added).toBe(1500);
    expect(res.lines[0]).toEqual({
      kind: "unchanged",
      text: "same",
      oldLineNumber: 1,
      newLineNumber: 1,
    });
    expect(res.lines[res.lines.length - 1]).toEqual({
      kind: "unchanged",
      text: "end",
      oldLineNumber: 1502,
      newLineNumber: 1502,
    });
  });
});
