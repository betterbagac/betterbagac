import {
  COLLECTION_SCHEMAS,
  parseTargetPath,
  REVIEW_COLLECTIONS,
} from "@core/review/collections";
import {
  resolveCandidateProvenance,
  StagedCandidateEnvelopeSchema,
} from "@core/review/staging-schema";
import { describe, expect, it } from "vitest";

describe("parseTargetPath", () => {
  it("accepts all 9 collection prefixes with yaml, yml, and json extensions", () => {
    expect(REVIEW_COLLECTIONS).toHaveLength(9);
    for (const collection of REVIEW_COLLECTIONS) {
      expect(COLLECTION_SCHEMAS[collection]).toBeDefined();
      const yamlRes = parseTargetPath(`${collection}/sample.yaml`);
      expect(yamlRes).toEqual({
        ok: true,
        collection,
        relativePath: `${collection}/sample.yaml`,
        format: "yaml",
      });
      const ymlRes = parseTargetPath(`${collection}/sample.yml`);
      expect(ymlRes).toEqual({
        ok: true,
        collection,
        relativePath: `${collection}/sample.yml`,
        format: "yaml",
      });
    }
    expect(parseTargetPath("dpwh/projects.json")).toEqual({
      ok: true,
      collection: "dpwh",
      relativePath: "dpwh/projects.json",
      format: "json",
    });
  });

  it("rejects traversal, absolute paths, backslashes, _staging, unknown collections, disallowed characters, dotfiles, and non-lowercase extensions", () => {
    for (const bad of [
      "",
      "../services/birth-certificate.yaml",
      "services/../finance/fy2024.yaml",
      "services/./birth-certificate.yaml",
      "/services/birth-certificate.yaml",
      "services\\birth-certificate.yaml",
      "_staging/foo.yaml",
      "unknown/foo.yaml",
      "services/foo.ts",
      "services/",
      "services/.yaml",
      "services/.hidden.yaml",
      "services/.hidden/foo.yaml",
      "services/foo\0.yaml",
      "services/my service.yaml",
      "services/foo.YAML",
      "services/foo.YML",
      "dpwh/projects.JSON",
    ]) {
      expect(parseTargetPath(bad).ok, `expected "${bad}" to fail`).toBe(false);
    }
  });
});

describe("StagedCandidateEnvelopeSchema & provenance resolution", () => {
  const validProvenance = {
    sourceName: "Citizens Charter 2026",
    sourceUrl: "https://example.gov.ph/charter",
    sourceTier: "primary-official" as const,
    retrievedAt: "2026-12-28",
    excerpt: "Fee: PHP 100",
  };

  it("accepts an envelope with explicit provenance and payload", () => {
    const parsed = StagedCandidateEnvelopeSchema.safeParse({
      target: "categories/certificates.yaml",
      stagedBy: "research-agent",
      stagedAt: "2026-12-28",
      notes: "Verified label",
      provenance: validProvenance,
      payload: {
        name: { en: "Certificates" },
        description: { en: "Civil records" },
      },
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(resolveCandidateProvenance(parsed.data)).toEqual(validProvenance);
    }
  });

  it("falls back to payload.provenance when envelope.provenance is omitted", () => {
    const parsed = StagedCandidateEnvelopeSchema.safeParse({
      target: "services/birth-certificate.yaml",
      payload: { slug: "birth-certificate", provenance: validProvenance },
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(resolveCandidateProvenance(parsed.data)).toEqual(validProvenance);
    }
  });

  it("rejects an envelope when neither envelope.provenance nor valid payload.provenance is present", () => {
    const parsed = StagedCandidateEnvelopeSchema.safeParse({
      target: "categories/certificates.yaml",
      payload: {
        name: { en: "Certificates" },
        description: { en: "Civil records" },
      },
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects an envelope with an invalid target path", () => {
    const parsed = StagedCandidateEnvelopeSchema.safeParse({
      target: "../services/birth-certificate.yaml",
      provenance: validProvenance,
      payload: { slug: "birth-certificate" },
    });
    expect(parsed.success).toBe(false);
  });
});
