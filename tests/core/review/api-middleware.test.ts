import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import {
  createReviewApiMiddleware,
  isLoopbackRequest,
} from "@core/review/api-middleware";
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

interface MockRequestOptions {
  method?: string;
  url: string;
  remoteAddress?: string;
  headers?: Record<string, string>;
  body?: string;
}

interface MockResponseCapture {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
  ended: boolean;
  nextCalled: boolean;
  json<T = unknown>(): T;
}

function createMockReq(opts: MockRequestOptions): IncomingMessage {
  const chunks =
    opts.body !== undefined ? [Buffer.from(opts.body, "utf8")] : [];
  const stream = Readable.from(chunks) as unknown as IncomingMessage;
  stream.method = opts.method ?? "GET";
  stream.url = opts.url;
  const normalizedHeaders: Record<string, string> = {};
  for (const [k, v] of Object.entries(opts.headers ?? {})) {
    normalizedHeaders[k.toLowerCase()] = v;
  }
  if (!("host" in normalizedHeaders)) {
    normalizedHeaders.host = "localhost:4321";
  }
  stream.headers = normalizedHeaders;
  (stream as { socket: { remoteAddress?: string } }).socket = {
    remoteAddress: opts.remoteAddress ?? "127.0.0.1",
  };
  return stream;
}

async function runMiddleware(
  middleware: ReturnType<typeof createReviewApiMiddleware>,
  opts: MockRequestOptions,
): Promise<MockResponseCapture> {
  const req = createMockReq(opts);

  return await new Promise<MockResponseCapture>((resolvePromise, reject) => {
    const headers: Record<string, string> = {};
    const chunks: Buffer[] = [];
    let statusCode = 200;
    let ended = false;
    let nextCalled = false;

    const finish = () => {
      const body = Buffer.concat(chunks).toString("utf8");
      resolvePromise({
        statusCode,
        headers,
        body,
        ended,
        nextCalled,
        json<T = unknown>() {
          return JSON.parse(body) as T;
        },
      });
    };

    const res = {
      get statusCode() {
        return statusCode;
      },
      set statusCode(code: number) {
        statusCode = code;
      },
      setHeader(name: string, value: string | number | readonly string[]) {
        headers[name.toLowerCase()] = Array.isArray(value)
          ? value.join(", ")
          : String(value);
        return this;
      },
      getHeader(name: string) {
        return headers[name.toLowerCase()];
      },
      writeHead(code: number, hdrs?: Record<string, string>) {
        statusCode = code;
        if (hdrs) {
          for (const [k, v] of Object.entries(hdrs)) {
            headers[k.toLowerCase()] = v;
          }
        }
        return this;
      },
      write(chunk: string | Buffer) {
        chunks.push(
          Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, "utf8"),
        );
        return true;
      },
      end(chunk?: string | Buffer) {
        if (chunk !== undefined) {
          chunks.push(
            Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, "utf8"),
          );
        }
        ended = true;
        finish();
        return this;
      },
    } as unknown as ServerResponse;

    const next = (err?: unknown) => {
      if (err) {
        reject(err);
        return;
      }
      nextCalled = true;
      finish();
    };

    middleware(req, res, next);
  });
}

describe("review api-middleware", () => {
  let rootDir: string;
  let contentRoot: string;
  let stagingDir: string;

  beforeEach(() => {
    rootDir = mkdtempSync(join(tmpdir(), "review-api-mw-"));
    contentRoot = join(rootDir, "content");
    stagingDir = join(contentRoot, "_staging");
    mkdirSync(stagingDir, { recursive: true });
  });

  afterEach(() => {
    rmSync(rootDir, { recursive: true, force: true });
  });

  describe("loopback guard", () => {
    it("recognizes IPv4, IPv6, and IPv4-mapped loopback requests with valid Host/Origin", () => {
      expect(
        isLoopbackRequest(
          createMockReq({
            url: "/_review",
            remoteAddress: "127.0.0.1",
            headers: { host: "localhost:4321" },
          }),
          false,
        ),
      ).toBe(true);

      expect(
        isLoopbackRequest(
          createMockReq({
            url: "/_review",
            remoteAddress: "::1",
            headers: { host: "[::1]:4321", origin: "http://[::1]:4321" },
          }),
          false,
        ),
      ).toBe(true);

      expect(
        isLoopbackRequest(
          createMockReq({
            url: "/_review",
            remoteAddress: "::ffff:127.0.0.1",
            headers: {
              host: "127.0.0.1:4321",
              origin: "http://127.0.0.1:4321",
            },
          }),
          false,
        ),
      ).toBe(true);

      expect(
        isLoopbackRequest(
          createMockReq({
            url: "/_review",
            remoteAddress: "127.0.0.1",
            headers: { host: "evil.example:4321" },
          }),
          false,
        ),
      ).toBe(false);
    });

    it("rejects GET /_review/api/candidates from 192.168.1.42 with 403 when allowLan is false", async () => {
      const mw = createReviewApiMiddleware({
        contentRoot,
        stagingDir,
        allowLan: false,
      });

      const res = await runMiddleware(mw, {
        method: "GET",
        url: "/_review/api/candidates",
        remoteAddress: "192.168.1.42",
      });

      expect(res.statusCode).toBe(403);
      expect(res.nextCalled).toBe(false);
    });

    it("rejects POST /_review/api/approve from 127.0.0.1 with cross-origin Origin header with 403 without touching disk", async () => {
      const stagedPath = join(stagingDir, "service.yaml");
      writeFileSync(
        stagedPath,
        yaml.dump({
          target: "services/birth-certificate.yaml",
          payload: VALID_SERVICE_PAYLOAD,
        }),
        "utf8",
      );

      const mw = createReviewApiMiddleware({
        contentRoot,
        stagingDir,
        allowLan: false,
      });

      const res = await runMiddleware(mw, {
        method: "POST",
        url: "/_review/api/approve",
        remoteAddress: "127.0.0.1",
        headers: {
          host: "localhost:4321",
          origin: "https://evil.example",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          filename: "service.yaml",
          target: "services/birth-certificate.yaml",
          rawText: yaml.dump(VALID_SERVICE_PAYLOAD),
        }),
      });

      expect(res.statusCode).toBe(403);
      expect(existsSync(stagedPath)).toBe(true);
      expect(
        existsSync(join(contentRoot, "services", "birth-certificate.yaml")),
      ).toBe(false);
    });

    it("allows 192.168.1.42 when allowLan is true", async () => {
      const mw = createReviewApiMiddleware({
        contentRoot,
        stagingDir,
        allowLan: true,
      });

      const res = await runMiddleware(mw, {
        method: "GET",
        url: "/_review/api/candidates",
        remoteAddress: "192.168.1.42",
        headers: { host: "192.168.1.10:4321" },
      });

      expect(res.statusCode).toBe(200);
      expect(res.json()).toEqual({ candidates: [] });
    });

    it("rejects non-loopback GET /_review with 403 and passes loopback GET /_review to next()", async () => {
      const mw = createReviewApiMiddleware({
        contentRoot,
        stagingDir,
        allowLan: false,
      });

      const blocked = await runMiddleware(mw, {
        method: "GET",
        url: "/_review",
        remoteAddress: "192.168.1.42",
      });
      expect(blocked.statusCode).toBe(403);
      expect(blocked.nextCalled).toBe(false);

      const allowed = await runMiddleware(mw, {
        method: "GET",
        url: "/_review",
        remoteAddress: "127.0.0.1",
      });
      expect(allowed.nextCalled).toBe(true);
    });

    it("rejects cross-port localhost Origin CSRF with 403 and rejects malformed Host headers", async () => {
      for (const badHost of [
        "localhost:4321/path",
        "evil@localhost:4321",
        "localhost:4321?q=1",
        "localhost:4321#frag",
        "localhost:4321 ",
        "local host:4321",
      ]) {
        expect(
          isLoopbackRequest(
            createMockReq({
              url: "/_review",
              remoteAddress: "127.0.0.1",
              headers: { host: badHost },
            }),
            false,
          ),
          `expected Host "${badHost}" to be rejected`,
        ).toBe(false);
      }

      const mw = createReviewApiMiddleware({
        contentRoot,
        stagingDir,
        allowLan: false,
      });

      const crossPort = await runMiddleware(mw, {
        method: "POST",
        url: "/_review/api/validate",
        remoteAddress: "127.0.0.1",
        headers: {
          host: "localhost:4321",
          origin: "http://localhost:3000",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          target: "services/birth-certificate.yaml",
          rawText: yaml.dump(VALID_SERVICE_PAYLOAD),
        }),
      });

      expect(crossPort.statusCode).toBe(403);
    });

    it("guards percent-encoded /_review paths, subpaths, and rejects malformed URI encoding with 400", async () => {
      const mw = createReviewApiMiddleware({
        contentRoot,
        stagingDir,
        allowLan: false,
      });

      const encodedBlocked = await runMiddleware(mw, {
        method: "GET",
        url: "/%5freview/subpath",
        remoteAddress: "192.168.1.42",
      });
      expect(encodedBlocked.statusCode).toBe(403);

      const badUri = await runMiddleware(mw, {
        method: "GET",
        url: "/_review/%E0%A4%A",
        remoteAddress: "127.0.0.1",
      });
      expect(badUri.statusCode).toBe(400);
    });

    it("rejects non-JSON Content-Type (text/plain) on POST endpoints with 415 even when allowLan is true", async () => {
      for (const allowLan of [false, true]) {
        const mw = createReviewApiMiddleware({
          contentRoot,
          stagingDir,
          allowLan,
        });

        for (const endpoint of [
          "/_review/api/validate",
          "/_review/api/approve",
          "/_review/api/reject",
        ]) {
          const res = await runMiddleware(mw, {
            method: "POST",
            url: endpoint,
            remoteAddress: allowLan ? "192.168.1.42" : "127.0.0.1",
            headers: {
              host: allowLan ? "192.168.1.10:4321" : "localhost:4321",
              "content-type": "text/plain; charset=utf-8",
            },
            body: JSON.stringify({ filename: "x.yaml" }),
          });
          expect(
            res.statusCode,
            `expected 415 for ${endpoint} (allowLan=${String(allowLan)})`,
          ).toBe(415);
        }
      }
    });
  });

  describe("body size limit", () => {
    it("rejects POST /_review/api/validate exceeding maxBodyBytes with 413", async () => {
      const mw = createReviewApiMiddleware({
        contentRoot,
        stagingDir,
        maxBodyBytes: 1024,
      });

      const oversized = JSON.stringify({
        target: "services/birth-certificate.yaml",
        rawText: "a".repeat(2048),
      });

      const res = await runMiddleware(mw, {
        method: "POST",
        url: "/_review/api/validate",
        headers: { "content-type": "application/json" },
        body: oversized,
      });

      expect(res.statusCode).toBe(413);
    });
  });

  describe("API endpoints", () => {
    it("GET /_review/api/candidates returns 200 with candidates array", async () => {
      writeFileSync(
        join(stagingDir, "01-service.yaml"),
        yaml.dump({
          target: "services/birth-certificate.yaml",
          stagedBy: "research-agent",
          stagedAt: "2026-12-28",
          payload: VALID_SERVICE_PAYLOAD,
        }),
        "utf8",
      );

      const mw = createReviewApiMiddleware({ contentRoot, stagingDir });
      const res = await runMiddleware(mw, {
        method: "GET",
        url: "/_review/api/candidates",
      });

      expect(res.statusCode).toBe(200);
      expect(res.headers["content-type"]).toContain("application/json");
      const body = res.json<{ candidates: Array<{ filename: string }> }>();
      expect(body.candidates).toHaveLength(1);
      expect(body.candidates[0].filename).toBe("01-service.yaml");
    });

    it("POST /_review/api/validate returns 200 with valid, errors, and diff", async () => {
      const mw = createReviewApiMiddleware({ contentRoot, stagingDir });
      const res = await runMiddleware(mw, {
        method: "POST",
        url: "/_review/api/validate",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          target: "services/birth-certificate.yaml",
          rawText: yaml.dump(VALID_SERVICE_PAYLOAD),
        }),
      });

      expect(res.statusCode).toBe(200);
      const body = res.json<{
        valid: boolean;
        errors: unknown[];
        diff: { added: number; isIdentical: boolean };
      }>();
      expect(body.valid).toBe(true);
      expect(body.errors).toEqual([]);
      expect(body.diff.added).toBeGreaterThan(0);
      expect(body.diff.isIdentical).toBe(false);
    });

    it("POST /_review/api/approve returns 422 for invalid payload and 200 for valid payload", async () => {
      const stagedPath = join(stagingDir, "service.yaml");
      writeFileSync(
        stagedPath,
        yaml.dump({
          target: "services/birth-certificate.yaml",
          payload: VALID_SERVICE_PAYLOAD,
        }),
        "utf8",
      );

      const mw = createReviewApiMiddleware({ contentRoot, stagingDir });

      const invalidRes = await runMiddleware(mw, {
        method: "POST",
        url: "/_review/api/approve",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          filename: "service.yaml",
          target: "services/birth-certificate.yaml",
          rawText: yaml.dump({ slug: "incomplete" }),
        }),
      });

      expect(invalidRes.statusCode).toBe(422);
      expect(existsSync(stagedPath)).toBe(true);
      expect(
        existsSync(join(contentRoot, "services", "birth-certificate.yaml")),
      ).toBe(false);

      const validRes = await runMiddleware(mw, {
        method: "POST",
        url: "/_review/api/approve",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          filename: "service.yaml",
          target: "services/birth-certificate.yaml",
          rawText: yaml.dump(VALID_SERVICE_PAYLOAD),
        }),
      });

      expect(validRes.statusCode).toBe(200);
      expect(validRes.json()).toEqual({
        ok: true,
        writtenPath: "services/birth-certificate.yaml",
        deletedFilename: "service.yaml",
      });
      expect(existsSync(stagedPath)).toBe(false);
      const writtenPath = join(
        contentRoot,
        "services",
        "birth-certificate.yaml",
      );
      expect(existsSync(writtenPath)).toBe(true);
      expect(yaml.load(readFileSync(writtenPath, "utf8"))).toEqual(
        VALID_SERVICE_PAYLOAD,
      );
    });

    it("POST /_review/api/reject deletes staged file and returns 200", async () => {
      const stagedPath = join(stagingDir, "drop-me.yaml");
      writeFileSync(
        stagedPath,
        "target: services/x.yaml\npayload: {}\n",
        "utf8",
      );

      const mw = createReviewApiMiddleware({ contentRoot, stagingDir });
      const res = await runMiddleware(mw, {
        method: "POST",
        url: "/_review/api/reject",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ filename: "drop-me.yaml" }),
      });

      expect(res.statusCode).toBe(200);
      expect(res.json()).toEqual({
        ok: true,
        deletedFilename: "drop-me.yaml",
      });
      expect(existsSync(stagedPath)).toBe(false);
    });
  });

  describe("non-matching routes", () => {
    it("passes through via next() for unrelated paths like /services", async () => {
      const mw = createReviewApiMiddleware({ contentRoot, stagingDir });
      const res = await runMiddleware(mw, {
        method: "GET",
        url: "/services",
        remoteAddress: "192.168.1.42",
      });

      expect(res.nextCalled).toBe(true);
      expect(res.ended).toBe(false);
    });
  });
});
