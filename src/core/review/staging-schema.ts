import { type Provenance, ProvenanceSchema } from "@core/schemas/provenance";
import { z } from "zod";
import { parseTargetPath } from "./collections";

/**
 * Envelope wrapping a candidate record staged for human review before it is
 * promoted into production civic content.
 */
export const StagedCandidateEnvelopeSchema = z
  .object({
    target: z
      .string()
      .trim()
      .min(1)
      .superRefine((value, ctx) => {
        const parsed = parseTargetPath(value);
        if (!parsed.ok) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: parsed.error,
          });
        }
      }),
    stagedBy: z.string().trim().min(1).optional(),
    stagedAt: z.string().trim().min(1).optional(),
    notes: z.string().optional(),
    provenance: ProvenanceSchema.optional(),
    payload: z.record(z.string(), z.unknown()),
  })
  .superRefine((value, ctx) => {
    if (value.provenance) return;
    const payloadProvenance = ProvenanceSchema.safeParse(
      value.payload.provenance,
    );
    if (!payloadProvenance.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["provenance"],
        message:
          "provenance is required on the envelope when payload.provenance is absent or invalid",
      });
    }
  });

export type StagedCandidateEnvelope = z.infer<
  typeof StagedCandidateEnvelopeSchema
>;

/**
 * Resolves the effective provenance record from the envelope or, as fallback,
 * from `payload.provenance`.
 */
export function resolveCandidateProvenance(
  envelope: StagedCandidateEnvelope,
): Provenance | null {
  if (envelope.provenance) {
    return envelope.provenance;
  }
  const parsed = ProvenanceSchema.safeParse(envelope.payload.provenance);
  return parsed.success ? parsed.data : null;
}
