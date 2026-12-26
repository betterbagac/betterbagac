import { z } from "zod";

export const SOURCE_TIERS = [
  "primary-official",
  "official-social",
  "news-civic",
  "folklore-historical",
  "unverified-legacy",
] as const;

export const SourceTier = z.enum(SOURCE_TIERS);
export type SourceTier = z.infer<typeof SourceTier>;
export const SourceTierSchema = SourceTier;

export const BilingualTextSchema = z.object({
  en: z.string().trim().min(1),
  fil: z.string().trim().min(1).optional(),
});
export type BilingualText = z.infer<typeof BilingualTextSchema>;

export const LocalizedTextSchema = z.union([
  z.string().trim().min(1),
  BilingualTextSchema,
]);
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export const IsoDateSchema = z
  .string()
  .refine(isValidIsoDate, "Expected an ISO calendar date (YYYY-MM-DD)");
export type IsoDate = z.infer<typeof IsoDateSchema>;

export const ProvenanceSchema = z
  .object({
    sourceName: z.string().trim().min(1),
    sourceUrl: z.string().url().optional(),
    sourceTier: SourceTier,
    retrievedAt: IsoDateSchema.optional(),
    excerpt: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.sourceTier !== "unverified-legacy" && !value.retrievedAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["retrievedAt"],
        message: `retrievedAt is required for sourceTier "${value.sourceTier}"`,
      });
    }
  });
export type Provenance = z.infer<typeof ProvenanceSchema>;
