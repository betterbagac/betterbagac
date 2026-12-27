import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  approveStagedCandidate,
  listStagedCandidates,
  rejectStagedCandidate,
  resolveSafeStagingFile,
  resolveSafeTargetPath,
  serializePayload,
  validatePayloadText,
} from "@core/review/fs-ops";
import yaml from "js-yaml";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const VALID_PROVENANCE = {
  sourceName: "Citizens Charter 2026",
  sourceUrl: "https://example.gov.ph/charter",
  sourceTier: "primary-official" as const,
  retrievedAt: "2026-12-28",
  excerpt: "Processing fee: PHP 100",
};

const VALID_SERVICE_PAYLOAD = {
  slug: "birth-certificate",
  categoryId: "certificates",
  title: { en: "Birth Certificate" },
  description: { en: "Request a certified true copy of a birth record." },
  office: "Office of the Municipal Civil Registrar",
  isPartial: false,
  provenance: VALID_PROVENANCE,
};

const VALID_FINANCE_PAYLOAD = {
  fiscalYear: 2026,
  receipts: {
    local: 25_000_000,
    external: 150_000_000,
    total: 175_000_000,
  },
  expenditure: 160_000_000,
  netOperating: 15_000_000,
  provenance: VALID_PROVENANCE,
};

describe("review fs-ops", () => {
  let rootDir: string;
  let contentRoot: string;
  let stagingDir: string;

  beforeEach(() => {
    rootDir = mkdtempSync(join(tmpdir(), "review-fs-ops-"));
    contentRoot = join(rootDir, "content");
    stagingDir = join(contentRoot, "_staging");
    mkdirSync(contentRoot, { recursive: true });
  });

  afterEach(() => {
    rmSync(rootDir, { recursive: true, force: true });
  });

  it("returns an empty array when _staging/ is missing or contains only .gitkeep", () => {
    expect(listStagedCandidates(stagingDir, contentRoot)).toEqual([]);

    mkdirSync(stagingDir, { recursive: true });
    writeFileSync(join(stagingDir, ".gitkeep"), "", "utf8");
    expect(listStagedCandidates(stagingDir, contentRoot)).toEqual([]);
  });

  it("parses valid YAML and JSON envelopes, computing isNew, currentText, proposedText, diff, and validation", () => {
    mkdirSync(stagingDir, { recursive: true });
    mkdirSync(join(contentRoot, "services"), { recursive: true });

    const existingService = {
      ...VALID_SERVICE_PAYLOAD,
      description: { en: "Legacy description." },
    };
    const existingText = serializePayload(existingService, "yaml");
    writeFileSync(
      join(contentRoot, "services", "birth-certificate.yaml"),
      existingText,
      "utf8",
    );

    writeFileSync(
      join(stagingDir, "01-service-update.yaml"),
      yaml.dump({
        target: "services/birth-certificate.yaml",
        stagedBy: "research-agent",
        stagedAt: "2026-12-28",
        notes: "Updated description from 2026 charter",
        payload: VALID_SERVICE_PAYLOAD,
      }),
      "utf8",
    );

    writeFileSync(
      join(stagingDir, "02-finance-new.json"),
      JSON.stringify(
        {
          target: "finance/fy2026.json",
          stagedBy: "finance-volunteer",
          stagedAt: "2026-12-28",
          provenance: VALID_PROVENANCE,
          payload: VALID_FINANCE_PAYLOAD,
        },
        null,
        2,
      ),
      "utf8",
    );

    const candidates = listStagedCandidates(stagingDir, contentRoot);
    expect(candidates).toHaveLength(2);

    const [serviceCandidate, financeCandidate] = candidates;
    expect(serviceCandidate.filename).toBe("01-service-update.yaml");
    expect(serviceCandidate.target).toBe("services/birth-certificate.yaml");
    expect(serviceCandidate.collection).toBe("services");
    expect(serviceCandidate.format).toBe("yaml");
    expect(serviceCandidate.isNew).toBe(false);
    expect(serviceCandidate.currentText).toBe(existingText);
    expect(serviceCandidate.proposedText).toBe(
      serializePayload(VALID_SERVICE_PAYLOAD, "yaml"),
    );
    expect(serviceCandidate.diff.isIdentical).toBe(false);
    expect(serviceCandidate.diff.added).toBeGreaterThan(0);
    expect(serviceCandidate.diff.removed).toBeGreaterThan(0);
    expect(serviceCandidate.validation.valid).toBe(true);
    expect(serviceCandidate.parseError).toBeNull();
    expect(serviceCandidate.provenance).toEqual(VALID_PROVENANCE);
    expect(serviceCandidate.notes).toBe(
      "Updated description from 2026 charter",
    );

    expect(financeCandidate.filename).toBe("02-finance-new.json");
    expect(financeCandidate.target).toBe("finance/fy2026.json");
    expect(financeCandidate.collection).toBe("finance");
    expect(financeCandidate.format).toBe("json");
    expect(financeCandidate.isNew).toBe(true);
    expect(financeCandidate.currentText).toBe("");
    expect(financeCandidate.proposedText).toBe(
      serializePayload(VALID_FINANCE_PAYLOAD, "json"),
    );
    expect(financeCandidate.diff.isIdentical).toBe(false);
    expect(financeCandidate.validation.valid).toBe(true);
    expect(financeCandidate.parseError).toBeNull();
  });

  it("handles malformed staged files gracefully without crashing and allows rejecting them", () => {
    mkdirSync(stagingDir, { recursive: true });
    const corruptYaml =
      "target: services/broken.yaml\npayload: [unterminated\n";
    writeFileSync(join(stagingDir, "corrupt.yaml"), corruptYaml, "utf8");

    const candidates = listStagedCandidates(stagingDir, contentRoot);
    expect(candidates).toHaveLength(1);
    expect(candidates[0].filename).toBe("corrupt.yaml");
    expect(candidates[0].parseError).not.toBeNull();
    expect(candidates[0].validation.valid).toBe(false);
    expect(candidates[0].proposedText).toBe(corruptYaml);

    const rejected = rejectStagedCandidate(stagingDir, "corrupt.yaml");
    expect(rejected).toEqual({ ok: true, deletedFilename: "corrupt.yaml" });
    expect(existsSync(join(stagingDir, "corrupt.yaml"))).toBe(false);
  });

  it("blocks path traversal and symlink escapes for both target paths and staging files", () => {
    mkdirSync(stagingDir, { recursive: true });
    mkdirSync(join(contentRoot, "services"), { recursive: true });

    expect(resolveSafeTargetPath(contentRoot, "../escape.yaml").ok).toBe(false);

    const outsideDir = mkdtempSync(join(tmpdir(), "review-outside-"));
    try {
      const outsideFile = join(outsideDir, "secret.yaml");
      writeFileSync(outsideFile, "secret: true\n", "utf8");

      symlinkSync(
        outsideFile,
        join(contentRoot, "services", "linked-secret.yaml"),
      );
      expect(
        resolveSafeTargetPath(contentRoot, "services/linked-secret.yaml").ok,
      ).toBe(false);

      symlinkSync(outsideDir, join(contentRoot, "services", "linked-dir"));
      expect(
        resolveSafeTargetPath(contentRoot, "services/linked-dir/new.yaml").ok,
      ).toBe(false);

      // Cross-collection symlink inside contentRoot must also be rejected
      mkdirSync(join(contentRoot, "finance"), { recursive: true });
      symlinkSync(
        join(contentRoot, "finance"),
        join(contentRoot, "services", "linked-finance"),
      );
      expect(
        resolveSafeTargetPath(
          contentRoot,
          "services/linked-finance/fy2026.yaml",
        ).ok,
      ).toBe(false);

      // Directory at target file path must be rejected (400, not EISDIR)
      mkdirSync(join(contentRoot, "services", "as-dir.yaml"), {
        recursive: true,
      });
      expect(
        resolveSafeTargetPath(contentRoot, "services/as-dir.yaml").ok,
      ).toBe(false);

      expect(resolveSafeStagingFile(stagingDir, "../secret.yaml").ok).toBe(
        false,
      );
      expect(resolveSafeStagingFile(stagingDir, "sub/file.yaml").ok).toBe(
        false,
      );
      expect(resolveSafeStagingFile(stagingDir, ".gitkeep").ok).toBe(false);

      symlinkSync(outsideFile, join(stagingDir, "linked-staged.yaml"));
      expect(resolveSafeStagingFile(stagingDir, "linked-staged.yaml").ok).toBe(
        false,
      );
    } finally {
      rmSync(outsideDir, { recursive: true, force: true });
    }
  });

  it("approves and atomically writes formatted YAML and JSON payloads, deleting the staged files", () => {
    mkdirSync(stagingDir, { recursive: true });
    writeFileSync(
      join(stagingDir, "service.yaml"),
      yaml.dump({
        target: "services/birth-certificate.yaml",
        payload: VALID_SERVICE_PAYLOAD,
      }),
      "utf8",
    );
    writeFileSync(
      join(stagingDir, "finance.json"),
      JSON.stringify({
        target: "finance/fy2026.json",
        payload: VALID_FINANCE_PAYLOAD,
      }),
      "utf8",
    );

    const yamlRaw = yaml.dump(VALID_SERVICE_PAYLOAD);
    const yamlRes = approveStagedCandidate(
      stagingDir,
      contentRoot,
      "service.yaml",
      "services/birth-certificate.yaml",
      yamlRaw,
    );
    expect(yamlRes).toEqual({
      ok: true,
      writtenPath: "services/birth-certificate.yaml",
      deletedFilename: "service.yaml",
    });

    const writtenYamlPath = join(
      contentRoot,
      "services",
      "birth-certificate.yaml",
    );
    expect(existsSync(writtenYamlPath)).toBe(true);
    const writtenYaml = readFileSync(writtenYamlPath, "utf8");
    expect(writtenYaml.endsWith("\n")).toBe(true);
    expect(yaml.load(writtenYaml)).toEqual(VALID_SERVICE_PAYLOAD);
    expect(existsSync(join(stagingDir, "service.yaml"))).toBe(false);

    const jsonRaw = JSON.stringify(VALID_FINANCE_PAYLOAD);
    const jsonRes = approveStagedCandidate(
      stagingDir,
      contentRoot,
      "finance.json",
      "finance/fy2026.json",
      jsonRaw,
    );
    expect(jsonRes).toEqual({
      ok: true,
      writtenPath: "finance/fy2026.json",
      deletedFilename: "finance.json",
    });

    const writtenJsonPath = join(contentRoot, "finance", "fy2026.json");
    expect(existsSync(writtenJsonPath)).toBe(true);
    const writtenJson = readFileSync(writtenJsonPath, "utf8");
    expect(writtenJson).toBe(
      `${JSON.stringify(VALID_FINANCE_PAYLOAD, null, 2)}\n`,
    );
    expect(existsSync(join(stagingDir, "finance.json"))).toBe(false);
  });

  it("returns 422 with validation issues for invalid payloads and leaves target and staged files untouched", () => {
    mkdirSync(stagingDir, { recursive: true });
    const stagedPath = join(stagingDir, "bad-service.yaml");
    writeFileSync(
      stagedPath,
      yaml.dump({
        target: "services/bad.yaml",
        provenance: VALID_PROVENANCE,
        payload: {},
      }),
      "utf8",
    );

    const missingRetrievedAt = {
      ...VALID_SERVICE_PAYLOAD,
      provenance: {
        sourceName: "Citizens Charter 2026",
        sourceTier: "primary-official",
      },
    };
    const res1 = approveStagedCandidate(
      stagingDir,
      contentRoot,
      "bad-service.yaml",
      "services/bad.yaml",
      yaml.dump(missingRetrievedAt),
    );
    expect(res1.ok).toBe(false);
    if (!res1.ok) {
      expect(res1.status).toBe(422);
      expect(res1.errors && res1.errors.length > 0).toBe(true);
    }
    expect(existsSync(join(contentRoot, "services", "bad.yaml"))).toBe(false);
    expect(existsSync(stagedPath)).toBe(true);

    const htmlExternalUrl = {
      ...VALID_SERVICE_PAYLOAD,
      externalUrl: "https://example.gov.ph/portal/billing.html",
    };
    const res2 = approveStagedCandidate(
      stagingDir,
      contentRoot,
      "bad-service.yaml",
      "services/bad.yaml",
      yaml.dump(htmlExternalUrl),
    );
    expect(res2.ok).toBe(false);
    if (!res2.ok) {
      expect(res2.status).toBe(422);
      expect(
        res2.errors?.some((issue) => issue.path.includes("externalUrl")),
      ).toBe(true);
    }
    expect(existsSync(join(contentRoot, "services", "bad.yaml"))).toBe(false);
    expect(existsSync(stagedPath)).toBe(true);

    const validatePreview = validatePayloadText(
      contentRoot,
      "services/bad.yaml",
      yaml.dump(htmlExternalUrl),
    );
    expect(validatePreview.ok).toBe(true);
    if (validatePreview.ok) {
      expect(validatePreview.validation.valid).toBe(false);
      expect(validatePreview.validation.errors.length).toBeGreaterThan(0);
    }
  });

  it("rejects only the specified staged file and returns 404 when missing", () => {
    mkdirSync(stagingDir, { recursive: true });
    writeFileSync(join(stagingDir, "keep.yaml"), "a: 1\n", "utf8");
    writeFileSync(join(stagingDir, "drop.yaml"), "b: 2\n", "utf8");

    const res = rejectStagedCandidate(stagingDir, "drop.yaml");
    expect(res).toEqual({ ok: true, deletedFilename: "drop.yaml" });
    expect(existsSync(join(stagingDir, "drop.yaml"))).toBe(false);
    expect(existsSync(join(stagingDir, "keep.yaml"))).toBe(true);

    const missing = rejectStagedCandidate(stagingDir, "drop.yaml");
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.status).toBe(404);
    }
  });

  it("rejects approving a malformed staged envelope (422) or mismatched target (400) without modifying disk", () => {
    mkdirSync(stagingDir, { recursive: true });

    const malformedPath = join(stagingDir, "malformed.yaml");
    writeFileSync(
      malformedPath,
      "target: services/birth-certificate.yaml\npayload: [unterminated\n",
      "utf8",
    );
    const malformedRes = approveStagedCandidate(
      stagingDir,
      contentRoot,
      "malformed.yaml",
      "services/birth-certificate.yaml",
      yaml.dump(VALID_SERVICE_PAYLOAD),
    );
    expect(malformedRes.ok).toBe(false);
    if (!malformedRes.ok) {
      expect(malformedRes.status).toBe(422);
    }
    expect(existsSync(malformedPath)).toBe(true);
    expect(
      existsSync(join(contentRoot, "services", "birth-certificate.yaml")),
    ).toBe(false);

    const mismatchedPath = join(stagingDir, "mismatched.yaml");
    writeFileSync(
      mismatchedPath,
      yaml.dump({
        target: "services/other-service.yaml",
        provenance: VALID_PROVENANCE,
        payload: VALID_SERVICE_PAYLOAD,
      }),
      "utf8",
    );
    const mismatchRes = approveStagedCandidate(
      stagingDir,
      contentRoot,
      "mismatched.yaml",
      "services/birth-certificate.yaml",
      yaml.dump(VALID_SERVICE_PAYLOAD),
    );
    expect(mismatchRes.ok).toBe(false);
    if (!mismatchRes.ok) {
      expect(mismatchRes.status).toBe(400);
    }
    expect(existsSync(mismatchedPath)).toBe(true);
    expect(
      existsSync(join(contentRoot, "services", "birth-certificate.yaml")),
    ).toBe(false);
  });

  it("matches listStagedCandidates proposedText exactly with what approveStagedCandidate writes to disk", () => {
    mkdirSync(stagingDir, { recursive: true });
    // Omit optional defaulted fields (e.g., isPartial) and include an extra key stripped by Zod
    const rawPayloadWithExtras = {
      ...VALID_SERVICE_PAYLOAD,
      extraIgnoredField: "should-be-stripped",
    };

    writeFileSync(
      join(stagingDir, "parity.yaml"),
      yaml.dump({
        target: "services/birth-certificate.yaml",
        payload: rawPayloadWithExtras,
      }),
      "utf8",
    );

    const [candidate] = listStagedCandidates(stagingDir, contentRoot);
    expect(candidate.validation.valid).toBe(true);
    expect(candidate.proposedText).not.toContain("extraIgnoredField");

    const approved = approveStagedCandidate(
      stagingDir,
      contentRoot,
      "parity.yaml",
      "services/birth-certificate.yaml",
      candidate.proposedText,
    );
    expect(approved.ok).toBe(true);

    const writtenText = readFileSync(
      join(contentRoot, "services", "birth-certificate.yaml"),
      "utf8",
    );
    expect(writtenText).toBe(candidate.proposedText);
  });
});
