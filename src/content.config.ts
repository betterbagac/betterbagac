import { defineCollection } from "astro:content";
import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { glob } from "astro/loaders";
import {
  CategorySchema,
  DpwhDatasetSchema,
  FinanceSchema,
  GovernmentSchema,
  HistorySchema,
  LegislativeSchema,
  NewsSchema,
  ServiceSchema,
  StatisticsSchema,
} from "./core/schemas";

const pattern = "**/*.{yaml,yml,json}";

/**
 * The content directories ship as empty `.gitkeep` placeholders until the data
 * migration lands. Astro's glob loader emits a warning for every empty match,
 * so keep the loader silent until real records exist; the moment a YAML/JSON
 * file appears, the standard glob loader takes over.
 */
const emptyLoader = {
  name: "empty-content-placeholder",
  load: async () => {},
};

function hasRecordFiles(directory: string): boolean {
  const absolute = resolve("src/site/content", directory);
  if (!existsSync(absolute)) return false;
  return readdirSync(absolute).some((entry) =>
    /\.(yaml|yml|json)$/i.test(entry),
  );
}

const categories = defineCollection({
  loader: hasRecordFiles("categories")
    ? glob({ pattern, base: "./src/site/content/categories" })
    : emptyLoader,
  schema: CategorySchema,
});

const services = defineCollection({
  loader: hasRecordFiles("services")
    ? glob({ pattern, base: "./src/site/content/services" })
    : emptyLoader,
  schema: ServiceSchema,
});

const finance = defineCollection({
  loader: hasRecordFiles("finance")
    ? glob({ pattern, base: "./src/site/content/finance" })
    : emptyLoader,
  schema: FinanceSchema,
});

const dpwh = defineCollection({
  loader: hasRecordFiles("dpwh")
    ? glob({ pattern, base: "./src/site/content/dpwh" })
    : emptyLoader,
  schema: DpwhDatasetSchema,
});

const statistics = defineCollection({
  loader: hasRecordFiles("statistics")
    ? glob({ pattern, base: "./src/site/content/statistics" })
    : emptyLoader,
  schema: StatisticsSchema,
});

const legislative = defineCollection({
  loader: hasRecordFiles("legislative")
    ? glob({ pattern, base: "./src/site/content/legislative" })
    : emptyLoader,
  schema: LegislativeSchema,
});

const news = defineCollection({
  loader: hasRecordFiles("news")
    ? glob({ pattern, base: "./src/site/content/news" })
    : emptyLoader,
  schema: NewsSchema,
});

const government = defineCollection({
  loader: hasRecordFiles("government")
    ? glob({ pattern, base: "./src/site/content/government" })
    : emptyLoader,
  schema: GovernmentSchema,
});

const history = defineCollection({
  loader: hasRecordFiles("history")
    ? glob({ pattern, base: "./src/site/content/history" })
    : emptyLoader,
  schema: HistorySchema,
});

export const collections = {
  categories,
  services,
  finance,
  dpwh,
  statistics,
  legislative,
  news,
  government,
  history,
};
