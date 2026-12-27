import type { IncomingMessage, ServerResponse } from "node:http";
import {
  approveStagedCandidate,
  listStagedCandidates,
  rejectStagedCandidate,
  validatePayloadText,
} from "./fs-ops";

export type ReviewApiMiddleware = (
  req: IncomingMessage,
  res: ServerResponse,
  next: (err?: unknown) => void,
) => void;

export interface ReviewMiddlewareOptions {
  contentRoot: string;
  stagingDir: string;
  allowLan?: boolean;
  maxBodyBytes?: number;
}

const DEFAULT_MAX_BODY_BYTES = 2 * 1024 * 1024;
const LOOPBACK_ADDRESSES = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);

function extractHostnameFromHost(
  hostHeader: string | undefined,
): string | null {
  if (!hostHeader || hostHeader.trim().length === 0) {
    return null;
  }
  try {
    return new URL(`http://${hostHeader.trim()}`).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function extractHostnameFromOrigin(originHeader: string): string | null {
  if (originHeader.trim().length === 0) {
    return null;
  }
  try {
    return new URL(originHeader.trim()).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Verifies that a request originated from a loopback interface with a loopback
 * `Host` header and (when present) a loopback `Origin` header, unless
 * `allowLan` is explicitly enabled.
 */
export function isLoopbackRequest(
  req: IncomingMessage,
  allowLan: boolean,
): boolean {
  if (allowLan) {
    return true;
  }

  const remoteAddress = req.socket?.remoteAddress;
  if (!remoteAddress || !LOOPBACK_ADDRESSES.has(remoteAddress)) {
    return false;
  }

  const hostHeader =
    typeof req.headers.host === "string" ? req.headers.host : undefined;
  const hostHostname = extractHostnameFromHost(hostHeader);
  if (!hostHostname || !LOOPBACK_HOSTNAMES.has(hostHostname)) {
    return false;
  }

  const originHeader =
    typeof req.headers.origin === "string" ? req.headers.origin : undefined;
  if (originHeader !== undefined) {
    const originHostname = extractHostnameFromOrigin(originHeader);
    if (!originHostname || !LOOPBACK_HOSTNAMES.has(originHostname)) {
      return false;
    }
  }

  return true;
}

function sendJson(
  res: ServerResponse,
  statusCode: number,
  payload: unknown,
): void {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

type BodyParseResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: 400 | 413; error: string };

function readJsonBody(
  req: IncomingMessage,
  maxBodyBytes: number,
): Promise<BodyParseResult> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: BodyParseResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const rawLength = req.headers["content-length"];
    if (typeof rawLength === "string") {
      const parsedLength = Number(rawLength);
      if (Number.isFinite(parsedLength) && parsedLength > maxBodyBytes) {
        finish({
          ok: false,
          status: 413,
          error: "Request body exceeds maximum allowed size",
        });
        return;
      }
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on("data", (chunk: string | Buffer) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, "utf8");
      totalBytes += buf.length;
      if (totalBytes > maxBodyBytes) {
        finish({
          ok: false,
          status: 413,
          error: "Request body exceeds maximum allowed size",
        });
        return;
      }
      chunks.push(buf);
    });

    req.on("end", () => {
      if (settled) return;
      const raw = Buffer.concat(chunks).toString("utf8");
      try {
        const parsed: unknown = JSON.parse(raw);
        if (
          typeof parsed !== "object" ||
          parsed === null ||
          Array.isArray(parsed)
        ) {
          finish({
            ok: false,
            status: 400,
            error: "JSON body must be an object",
          });
          return;
        }
        finish({ ok: true, data: parsed as Record<string, unknown> });
      } catch {
        finish({ ok: false, status: 400, error: "Invalid JSON body" });
      }
    });

    req.on("error", () => {
      finish({ ok: false, status: 400, error: "Failed to read request body" });
    });
  });
}

function getPathname(url: string | undefined): string {
  try {
    return new URL(url ?? "/", "http://localhost").pathname;
  } catch {
    return url ?? "/";
  }
}

/**
 * Creates the dev-only Connect middleware guarding `/_review` and serving the
 * `/_review/api/*` endpoints.
 */
export function createReviewApiMiddleware(
  options: ReviewMiddlewareOptions,
): ReviewApiMiddleware {
  const allowLan = options.allowLan ?? false;
  const maxBodyBytes = options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;

  return (req, res, next) => {
    const pathname = getPathname(req.url);

    if (pathname === "/_review" || pathname === "/_review/") {
      if (!isLoopbackRequest(req, allowLan)) {
        sendJson(res, 403, {
          error:
            "Forbidden: /_review is restricted to loopback requests (set REVIEW_ALLOW_LAN=1 to override).",
        });
        return;
      }
      next();
      return;
    }

    if (!pathname.startsWith("/_review/api/")) {
      next();
      return;
    }

    if (!isLoopbackRequest(req, allowLan)) {
      sendJson(res, 403, {
        error:
          "Forbidden: /_review/api is restricted to loopback requests (set REVIEW_ALLOW_LAN=1 to override).",
      });
      return;
    }

    const method = (req.method ?? "GET").toUpperCase();

    if (pathname === "/_review/api/candidates") {
      if (method !== "GET") {
        sendJson(res, 405, { error: "Method not allowed" });
        return;
      }
      try {
        const candidates = listStagedCandidates(
          options.stagingDir,
          options.contentRoot,
        );
        sendJson(res, 200, { candidates });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        sendJson(res, 500, { error: message });
      }
      return;
    }

    if (
      pathname === "/_review/api/validate" ||
      pathname === "/_review/api/approve" ||
      pathname === "/_review/api/reject"
    ) {
      if (method !== "POST") {
        sendJson(res, 405, { error: "Method not allowed" });
        return;
      }

      void readJsonBody(req, maxBodyBytes)
        .then((bodyResult) => {
          if (!bodyResult.ok) {
            sendJson(res, bodyResult.status, { error: bodyResult.error });
            return;
          }

          const body = bodyResult.data;

          if (pathname === "/_review/api/validate") {
            const { target, rawText } = body;
            if (typeof target !== "string" || typeof rawText !== "string") {
              sendJson(res, 400, {
                error: "Missing required string fields: target, rawText",
              });
              return;
            }
            const result = validatePayloadText(
              options.contentRoot,
              target,
              rawText,
            );
            if (!result.ok) {
              sendJson(res, 400, { error: result.error });
              return;
            }
            sendJson(res, 200, {
              valid: result.validation.valid,
              errors: result.validation.errors,
              diff: result.diff,
              currentText: result.currentText,
            });
            return;
          }

          if (pathname === "/_review/api/approve") {
            const { filename, target, rawText } = body;
            if (
              typeof filename !== "string" ||
              typeof target !== "string" ||
              typeof rawText !== "string"
            ) {
              sendJson(res, 400, {
                error:
                  "Missing required string fields: filename, target, rawText",
              });
              return;
            }
            const result = approveStagedCandidate(
              options.stagingDir,
              options.contentRoot,
              filename,
              target,
              rawText,
            );
            if (!result.ok) {
              sendJson(res, result.status, {
                ok: false,
                error: result.error,
                errors: result.errors ?? [],
              });
              return;
            }
            sendJson(res, 200, {
              ok: true,
              writtenPath: result.writtenPath,
              deletedFilename: result.deletedFilename,
            });
            return;
          }

          const { filename } = body;
          if (typeof filename !== "string") {
            sendJson(res, 400, {
              error: "Missing required string field: filename",
            });
            return;
          }
          const result = rejectStagedCandidate(options.stagingDir, filename);
          if (!result.ok) {
            sendJson(res, result.status, {
              ok: false,
              error: result.error,
            });
            return;
          }
          sendJson(res, 200, {
            ok: true,
            deletedFilename: result.deletedFilename,
          });
        })
        .catch((err: unknown) => {
          const message = err instanceof Error ? err.message : String(err);
          sendJson(res, 500, { error: message });
        });
      return;
    }

    sendJson(res, 404, { error: "Not found" });
  };
}
