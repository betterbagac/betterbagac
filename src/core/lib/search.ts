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
}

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

function tokenizeQuery(value: string): string[] {
  return foldText(value)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length > 0);
}

function buildHaystack(entry: SearchEntry): string {
  const fields = [
    entry.titleEn,
    entry.titleFil,
    entry.descEn,
    entry.descFil,
    entry.office,
    entry.officeFil ?? "",
    ...entry.keywords,
    entry.categoryNameEn ?? "",
    entry.categoryNameFil ?? "",
    entry.slug,
    entry.categoryId,
  ];
  return foldText(fields.join(" "));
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
  const matches = candidates.filter((entry) => {
    const haystack = buildHaystack(entry);
    return tokens.every((token) => haystack.includes(token));
  });
  return rankEntries(matches);
}
