/**
 * Classification of a line in a line-by-line diff.
 */
export type DiffLineKind = "unchanged" | "added" | "removed";

/**
 * Single line entry in a computed diff with 1-based source line numbers.
 */
export interface DiffLine {
  kind: DiffLineKind;
  text: string;
  oldLineNumber: number | null;
  newLineNumber: number | null;
}

/**
 * Summary and ordered line entries produced by comparing two text payloads.
 */
export interface DiffResult {
  lines: DiffLine[];
  added: number;
  removed: number;
  unchanged: number;
  isIdentical: boolean;
}

const MAX_DP_CELLS = 2_000_000;

function splitNormalizedLines(text: string): string[] {
  const normalized = text.replace(/\r\n/g, "\n");
  if (normalized === "") {
    return [];
  }
  const withoutTrailingNewline = normalized.endsWith("\n")
    ? normalized.slice(0, -1)
    : normalized;
  return withoutTrailingNewline.split("\n");
}

function appendMiddleDiff(
  oldMid: string[],
  newMid: string[],
  prefixOffset: number,
  lines: DiffLine[],
): void {
  const m = oldMid.length;
  const n = newMid.length;

  if (m === 0 && n === 0) {
    return;
  }

  if (m === 0) {
    for (let j = 0; j < n; j++) {
      lines.push({
        kind: "added",
        text: newMid[j],
        oldLineNumber: null,
        newLineNumber: prefixOffset + j + 1,
      });
    }
    return;
  }

  if (n === 0) {
    for (let i = 0; i < m; i++) {
      lines.push({
        kind: "removed",
        text: oldMid[i],
        oldLineNumber: prefixOffset + i + 1,
        newLineNumber: null,
      });
    }
    return;
  }

  // Guard against excessive DP table memory on very large differing windows.
  if (m * n > MAX_DP_CELLS) {
    for (let i = 0; i < m; i++) {
      lines.push({
        kind: "removed",
        text: oldMid[i],
        oldLineNumber: prefixOffset + i + 1,
        newLineNumber: null,
      });
    }
    for (let j = 0; j < n; j++) {
      lines.push({
        kind: "added",
        text: newMid[j],
        oldLineNumber: null,
        newLineNumber: prefixOffset + j + 1,
      });
    }
    return;
  }

  const stride = n + 1;
  const dp = new Uint32Array((m + 1) * stride);

  for (let i = m - 1; i >= 0; i--) {
    const row = i * stride;
    const nextRow = (i + 1) * stride;
    const oldLine = oldMid[i];
    for (let j = n - 1; j >= 0; j--) {
      if (oldLine === newMid[j]) {
        dp[row + j] = 1 + dp[nextRow + j + 1];
      } else {
        const down = dp[nextRow + j];
        const right = dp[row + j + 1];
        dp[row + j] = Math.max(down, right);
      }
    }
  }

  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (oldMid[i] === newMid[j]) {
      lines.push({
        kind: "unchanged",
        text: oldMid[i],
        oldLineNumber: prefixOffset + i + 1,
        newLineNumber: prefixOffset + j + 1,
      });
      i++;
      j++;
    } else if (dp[(i + 1) * stride + j] >= dp[i * stride + (j + 1)]) {
      lines.push({
        kind: "removed",
        text: oldMid[i],
        oldLineNumber: prefixOffset + i + 1,
        newLineNumber: null,
      });
      i++;
    } else {
      lines.push({
        kind: "added",
        text: newMid[j],
        oldLineNumber: null,
        newLineNumber: prefixOffset + j + 1,
      });
      j++;
    }
  }

  while (i < m) {
    lines.push({
      kind: "removed",
      text: oldMid[i],
      oldLineNumber: prefixOffset + i + 1,
      newLineNumber: null,
    });
    i++;
  }

  while (j < n) {
    lines.push({
      kind: "added",
      text: newMid[j],
      oldLineNumber: null,
      newLineNumber: prefixOffset + j + 1,
    });
    j++;
  }
}

/**
 * Computes a minimal line-by-line LCS diff between `currentText` and
 * `proposedText`, trimming shared prefix/suffix lines before running DP.
 */
export function computeLineDiff(
  currentText: string,
  proposedText: string,
): DiffResult {
  const oldLines = splitNormalizedLines(currentText);
  const newLines = splitNormalizedLines(proposedText);

  let prefix = 0;
  while (
    prefix < oldLines.length &&
    prefix < newLines.length &&
    oldLines[prefix] === newLines[prefix]
  ) {
    prefix++;
  }

  let suffix = 0;
  while (
    suffix < oldLines.length - prefix &&
    suffix < newLines.length - prefix &&
    oldLines[oldLines.length - 1 - suffix] ===
      newLines[newLines.length - 1 - suffix]
  ) {
    suffix++;
  }

  const lines: DiffLine[] = [];

  for (let i = 0; i < prefix; i++) {
    lines.push({
      kind: "unchanged",
      text: oldLines[i],
      oldLineNumber: i + 1,
      newLineNumber: i + 1,
    });
  }

  const oldMid = oldLines.slice(prefix, oldLines.length - suffix);
  const newMid = newLines.slice(prefix, newLines.length - suffix);
  appendMiddleDiff(oldMid, newMid, prefix, lines);

  const oldSuffixStart = oldLines.length - suffix;
  const newSuffixStart = newLines.length - suffix;
  for (let k = 0; k < suffix; k++) {
    lines.push({
      kind: "unchanged",
      text: oldLines[oldSuffixStart + k],
      oldLineNumber: oldSuffixStart + k + 1,
      newLineNumber: newSuffixStart + k + 1,
    });
  }

  let added = 0;
  let removed = 0;
  let unchanged = 0;
  for (const line of lines) {
    if (line.kind === "added") added++;
    else if (line.kind === "removed") removed++;
    else unchanged++;
  }

  return {
    lines,
    added,
    removed,
    unchanged,
    isIdentical: added === 0 && removed === 0,
  };
}
