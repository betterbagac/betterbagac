import type { Lang } from "@core/i18n/chrome";
import { localizePath } from "@core/i18n/routes";
import type { Category, Service } from "@core/schemas";
import { resolveLocalizedText } from "./services";

export type ServiceSearchInput = Service | { data: Service };
export type CategorySearchInput = Category | { data: Category };

export interface SearchEntry {
  slug: string;
  categoryId: string;
  isOnline: boolean;
  isPartial: boolean;
  externalUrl?: string;
  hrefEn: string;
  hrefFil: string;
  titleEn: string;
  titleFil: string;
  descEn: string;
  descFil: string;
  office: string;
  officeFil?: string;
  keywords: string[];
  categoryNameEn?: string;
  categoryNameFil?: string;
  feeEn?: string;
  feeFil?: string;
  processingTimeEn?: string;
  processingTimeFil?: string;
}

export interface HighlightSegment {
  text: string;
  match: boolean;
  start: number;
}

const FUZZY_MIN_TOKEN_LENGTH = 4;
const FUZZY_MIN_SIMILARITY = 0.72;

function unwrapItem<T>(input: T | { data: T }): T {
  if (typeof input === "object" && input !== null && "data" in input) {
    return (input as { data: T }).data;
  }
  return input as T;
}

function foldText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function splitWords(value: string): string[] {
  return foldText(value)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 0);
}

function tokenizeQuery(value: string): string[] {
  return splitWords(value);
}

function levenshteinDistance(left: string, right: string): number {
  if (left === right) return 0;
  if (left.length === 0) return right.length;
  if (right.length === 0) return left.length;

  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
    const current = [leftIndex + 1];
    for (let rightIndex = 0; rightIndex < right.length; rightIndex += 1) {
      const substitutionCost = left[leftIndex] === right[rightIndex] ? 0 : 1;
      const insertion = (current[rightIndex] ?? 0) + 1;
      const deletion = (previous[rightIndex + 1] ?? 0) + 1;
      const substitution = (previous[rightIndex] ?? 0) + substitutionCost;
      current.push(Math.min(insertion, deletion, substitution));
    }
    previous = current;
  }
  return previous[right.length] ?? 0;
}

function similarityScore(left: string, right: string): number {
  const longest = Math.max(left.length, right.length);
  if (longest === 0) return 1;
  return 1 - levenshteinDistance(left, right) / longest;
}

function isFuzzyTokenMatch(token: string, words: string[]): boolean {
  if (token.length < FUZZY_MIN_TOKEN_LENGTH) return false;
  return words.some(
    (word) =>
      word.length > 0 &&
      Math.abs(word.length - token.length) <=
        Math.ceil(token.length * (1 - FUZZY_MIN_SIMILARITY)) + 1 &&
      similarityScore(token, word) >= FUZZY_MIN_SIMILARITY,
  );
}

interface EntryAnalysis {
  titleFolded: string[];
  titleWords: string[];
  keywordFolded: string[];
  keywordWords: string[];
  categoryFolded: string[];
  categoryWords: string[];
  officeFolded: string[];
  officeWords: string[];
  descriptionFolded: string[];
  processingTimeFolded: string[];
  feeFolded: string[];
  slugFolded: string[];
  matchFields: string[];
}

function analyzeEntry(entry: SearchEntry): EntryAnalysis {
  const titleTexts = [entry.titleEn, entry.titleFil].filter(Boolean);
  const keywordTexts = entry.keywords.filter(Boolean);
  const categoryTexts = [
    entry.categoryNameEn ?? "",
    entry.categoryNameFil ?? "",
  ].filter(Boolean);
  const officeTexts = [entry.office, entry.officeFil ?? ""].filter(Boolean);
  const descriptionTexts = [entry.descEn, entry.descFil].filter(Boolean);
  const processingTexts = [
    entry.processingTimeEn ?? "",
    entry.processingTimeFil ?? "",
  ].filter(Boolean);
  const feeTexts = [entry.feeEn ?? "", entry.feeFil ?? ""].filter(Boolean);
  const slugTexts = [entry.slug, entry.categoryId].filter(Boolean);

  return {
    titleFolded: titleTexts.map(foldText),
    titleWords: titleTexts.flatMap(splitWords),
    keywordFolded: keywordTexts.map(foldText),
    keywordWords: keywordTexts.flatMap(splitWords),
    categoryFolded: categoryTexts.map(foldText),
    categoryWords: categoryTexts.flatMap(splitWords),
    officeFolded: officeTexts.map(foldText),
    officeWords: officeTexts.flatMap(splitWords),
    descriptionFolded: descriptionTexts.map(foldText),
    processingTimeFolded: processingTexts.map(foldText),
    feeFolded: feeTexts.map(foldText),
    slugFolded: slugTexts.map(foldText),
    matchFields: [
      ...titleTexts,
      ...descriptionTexts,
      ...officeTexts,
      ...keywordTexts,
      ...categoryTexts,
      ...processingTexts,
      ...feeTexts,
      ...slugTexts,
    ].map(foldText),
  };
}

function fieldContainsToken(values: string[], token: string): boolean {
  return values.some((value) => value.includes(token));
}

function tokenMatchesFields(analysis: EntryAnalysis, token: string): boolean {
  if (fieldContainsToken(analysis.matchFields, token)) return true;
  const words = analysis.matchFields.flatMap((value) =>
    value.split(/[^\p{L}\p{N}]+/u).filter(Boolean),
  );
  return isFuzzyTokenMatch(token, words);
}

export function buildSearchIndex(
  services: ServiceSearchInput[],
  categories: CategorySearchInput[] = [],
): SearchEntry[] {
  const categoryById = new Map<string, Category>();
  for (const rawCategory of categories) {
    const category = unwrapItem(rawCategory);
    for (const id of [category.id, category.slug]) {
      if (id) categoryById.set(id, category);
    }
  }

  const entries: SearchEntry[] = [];
  for (const rawService of services) {
    const service = unwrapItem(rawService);
    const slug = service.slug ?? service.id ?? "";
    const externalUrl = service.externalUrl?.trim() || undefined;
    if (!slug && !externalUrl) continue;

    const category = categoryById.get(service.categoryId);
    const fallbackToEnglish = (fil: string | undefined, en: string) =>
      fil?.trim() ? fil : en;
    const titleEn = service.title.en;
    const titleFil = fallbackToEnglish(service.title.fil, titleEn);
    const descEn = service.description.en;
    const descFil = fallbackToEnglish(service.description.fil, descEn);
    const office = resolveLocalizedText(service.office, "en");
    const officeFil = resolveLocalizedText(service.office, "fil");
    const categoryNameEn = category
      ? resolveLocalizedText(category.name, "en")
      : undefined;
    const categoryNameFil = category
      ? resolveLocalizedText(category.name, "fil")
      : undefined;
    const feeEn = resolveLocalizedText(service.fee, "en");
    const feeFil = resolveLocalizedText(service.fee, "fil");
    const processingTimeEn = resolveLocalizedText(service.processingTime, "en");
    const processingTimeFil = resolveLocalizedText(
      service.processingTime,
      "fil",
    );

    entries.push({
      slug,
      categoryId: service.categoryId,
      isOnline: service.isOnline === true,
      isPartial: service.isPartial,
      ...(externalUrl ? { externalUrl } : {}),
      hrefEn: externalUrl ?? localizePath(`/service-details/${slug}`, "en"),
      hrefFil: externalUrl ?? localizePath(`/service-details/${slug}`, "fil"),
      titleEn,
      titleFil,
      descEn,
      descFil,
      office,
      ...(officeFil ? { officeFil } : {}),
      keywords: [...(service.keywords ?? [])],
      ...(categoryNameEn ? { categoryNameEn } : {}),
      ...(categoryNameFil ? { categoryNameFil } : {}),
      ...(feeEn.trim() ? { feeEn } : {}),
      ...(feeFil.trim() ? { feeFil } : {}),
      ...(processingTimeEn.trim() ? { processingTimeEn } : {}),
      ...(processingTimeFil.trim() ? { processingTimeFil } : {}),
    });
  }
  return entries;
}

function rankEntries(entries: SearchEntry[]): SearchEntry[] {
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((left, right) => {
      const partialRank =
        Number(left.entry.isPartial) - Number(right.entry.isPartial);
      return partialRank !== 0 ? partialRank : left.index - right.index;
    })
    .map(({ entry }) => entry);
}

function bestTitleMatchLevel(analysis: EntryAnalysis, token: string): number {
  if (analysis.titleWords.includes(token)) return 80;
  if (analysis.titleWords.some((word) => word.startsWith(token))) return 60;
  if (fieldContainsToken(analysis.titleFolded, token)) return 40;
  if (isFuzzyTokenMatch(token, analysis.titleWords)) return 20;
  return 0;
}

function bestKeywordMatchLevel(analysis: EntryAnalysis, token: string): number {
  if (analysis.keywordFolded.includes(token)) return 35;
  if (fieldContainsToken(analysis.keywordFolded, token)) return 20;
  if (isFuzzyTokenMatch(token, analysis.keywordWords)) return 10;
  return 0;
}

function bestCategoryMatchLevel(
  analysis: EntryAnalysis,
  token: string,
): number {
  if (fieldContainsToken(analysis.categoryFolded, token)) return 15;
  if (isFuzzyTokenMatch(token, analysis.categoryWords)) return 8;
  return 0;
}

function bestOfficeMatchLevel(analysis: EntryAnalysis, token: string): number {
  if (fieldContainsToken(analysis.officeFolded, token)) return 12;
  if (isFuzzyTokenMatch(token, analysis.officeWords)) return 6;
  return 0;
}

function scoreEntry(
  entry: SearchEntry,
  analysis: EntryAnalysis,
  tokens: string[],
): number {
  const foldedQuery = tokens.join(" ");
  let score = 0;

  if (analysis.titleFolded.some((title) => title === foldedQuery)) {
    score += 200;
  }
  if (analysis.titleFolded.some((title) => title.includes(foldedQuery))) {
    score += 100;
  }

  for (const token of tokens) {
    score += bestTitleMatchLevel(analysis, token);
    score += bestKeywordMatchLevel(analysis, token);
    score += bestCategoryMatchLevel(analysis, token);
    score += bestOfficeMatchLevel(analysis, token);
    if (fieldContainsToken(analysis.descriptionFolded, token)) score += 10;
    if (fieldContainsToken(analysis.processingTimeFolded, token)) score += 8;
    if (fieldContainsToken(analysis.slugFolded, token)) score += 10;
  }

  if (entry.isPartial) score -= 50;
  return score;
}

export function searchServices(
  index: SearchEntry[],
  query: string,
  categoryId?: string,
): SearchEntry[] {
  const normalizedCategory = categoryId?.trim();
  const candidates =
    normalizedCategory && normalizedCategory !== "all"
      ? index.filter((entry) => entry.categoryId === normalizedCategory)
      : index;
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return rankEntries(candidates);

  const matches: Array<{ entry: SearchEntry; score: number; index: number }> =
    [];
  candidates.forEach((entry, index) => {
    const analysis = analyzeEntry(entry);
    const matchesAllTokens = tokens.every((token) =>
      tokenMatchesFields(analysis, token),
    );
    if (!matchesAllTokens) return;
    matches.push({
      entry,
      score: scoreEntry(entry, analysis, tokens),
      index,
    });
  });

  return matches
    .sort((left, right) => {
      if (right.score !== left.score) return right.score - left.score;
      const partialRank =
        Number(left.entry.isPartial) - Number(right.entry.isPartial);
      return partialRank !== 0 ? partialRank : left.index - right.index;
    })
    .map(({ entry }) => entry);
}

export function highlightMatch(
  text: string,
  query: string,
): HighlightSegment[] {
  if (text.length === 0) return [];
  const tokens = Array.from(new Set(tokenizeQuery(query))).filter(Boolean);
  if (tokens.length === 0) {
    return [{ text, match: false, start: 0 }];
  }

  let folded = "";
  const indexMap: number[] = [];
  for (let index = 0; index < text.length; ) {
    const codePoint = text.codePointAt(index);
    if (codePoint === undefined) break;
    const character = String.fromCodePoint(codePoint);
    const foldedCharacter = foldText(character);
    for (const foldedChar of foldedCharacter) {
      folded += foldedChar;
      indexMap.push(index);
    }
    index += character.length;
  }

  const intervals: Array<[number, number]> = [];
  for (const token of tokens) {
    let searchFrom = 0;
    while (searchFrom <= folded.length - token.length) {
      const foundIndex = folded.indexOf(token, searchFrom);
      if (foundIndex === -1) break;
      const originalStart = indexMap[foundIndex] ?? 0;
      const lastFoldedIndex = foundIndex + token.length - 1;
      const lastOriginalStart = indexMap[lastFoldedIndex] ?? originalStart;
      const codePoint = text.codePointAt(lastOriginalStart);
      const lastLength =
        codePoint === undefined ? 1 : String.fromCodePoint(codePoint).length;
      intervals.push([originalStart, lastOriginalStart + lastLength]);
      searchFrom = foundIndex + token.length;
    }
  }

  if (intervals.length === 0) {
    return [{ text, match: false, start: 0 }];
  }

  intervals.sort((left, right) => left[0] - right[0] || left[1] - right[1]);
  const merged: Array<[number, number]> = [];
  for (const interval of intervals) {
    const previous = merged[merged.length - 1];
    if (previous && interval[0] <= previous[1]) {
      previous[1] = Math.max(previous[1], interval[1]);
    } else {
      merged.push([...interval]);
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({
        text: text.slice(cursor, start),
        match: false,
        start: cursor,
      });
    }
    if (end > start) {
      segments.push({
        text: text.slice(start, end),
        match: true,
        start,
      });
    }
    cursor = Math.max(cursor, end);
  }
  if (cursor < text.length) {
    segments.push({
      text: text.slice(cursor),
      match: false,
      start: cursor,
    });
  }
  return segments;
}

export function isFastService(entry: SearchEntry): boolean {
  return (
    /same\s*day/i.test(entry.processingTimeEn ?? "") ||
    /same\s*day/i.test(entry.processingTimeFil ?? "")
  );
}

export function getSearchSuggestions(
  index: SearchEntry[],
  query: string,
  popularSearches: string[],
  lang: Lang,
): string[] {
  const foldedQuery = foldText(query).trim();
  const tokens = tokenizeQuery(query);
  if (foldedQuery.length === 0 || tokens.length === 0) return [];

  const candidates: string[] = [];
  for (const entry of index) {
    const title =
      lang === "fil"
        ? entry.titleFil || entry.titleEn
        : entry.titleEn || entry.titleFil;
    if (title.trim().length > 0) candidates.push(title.trim());
  }
  for (const popular of popularSearches) {
    if (popular.trim().length > 0) candidates.push(popular.trim());
  }

  const seen = new Set<string>();
  const ranked: Array<{ suggestion: string; score: number; order: number }> =
    [];
  candidates.forEach((candidate, order) => {
    const foldedCandidate = foldText(candidate);
    if (seen.has(foldedCandidate)) return;
    if (foldedCandidate === foldedQuery) return;

    let score = 0;
    if (foldedCandidate.includes(foldedQuery)) score += 100;
    const candidateWords = splitWords(candidate);
    for (const token of tokens) {
      if (foldedCandidate.includes(token)) {
        score += 30;
      } else if (
        token.length >= FUZZY_MIN_TOKEN_LENGTH &&
        candidateWords.some(
          (word) =>
            word.length > 0 &&
            similarityScore(token, word) >= 0.6 &&
            Math.abs(word.length - token.length) <= 4,
        )
      ) {
        score += 10;
      }
    }
    if (score === 0) return;
    seen.add(foldedCandidate);
    ranked.push({ suggestion: candidate, score, order });
  });

  return ranked
    .sort((left, right) =>
      right.score !== left.score
        ? right.score - left.score
        : left.order - right.order,
    )
    .slice(0, 5)
    .map(({ suggestion }) => suggestion);
}
