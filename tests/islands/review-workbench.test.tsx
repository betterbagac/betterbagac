// @vitest-environment jsdom

import type { StagedCandidateSummary } from "@core/review/fs-ops";
import { ReviewWorkbench } from "@core/review/ReviewWorkbench";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    class ResizeObserverStub {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    globalThis.ResizeObserver =
      ResizeObserverStub as unknown as typeof ResizeObserver;
  }
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function makeCandidate(
  overrides: Partial<StagedCandidateSummary> = {},
): StagedCandidateSummary {
  return {
    filename: "2026-12-28-birth-cert.yaml",
    target: "services/birth-certificate.yaml",
    collection: "services",
    format: "yaml",
    isNew: false,
    provenance: {
      sourceName: "Municipal Citizens Charter 2026",
      sourceUrl: "https://example.gov.ph/charter/birth-certificate",
      sourceTier: "primary-official",
      retrievedAt: "2026-12-28",
      excerpt: "Processing time is 15 minutes at the Local Civil Registrar.",
    },
    notes: "Verified against the posted 2026 charter PDF.",
    stagedBy: "research-agent",
    stagedAt: "2026-12-28T08:00:00Z",
    currentText: "slug: birth-certificate\nfee: PHP 100\n",
    proposedText: "slug: birth-certificate\nfee: PHP 150\n",
    diff: {
      lines: [
        {
          kind: "unchanged",
          text: "slug: birth-certificate",
          oldLineNumber: 1,
          newLineNumber: 1,
        },
        {
          kind: "removed",
          text: "fee: PHP 100",
          oldLineNumber: 2,
          newLineNumber: null,
        },
        {
          kind: "added",
          text: "fee: PHP 150",
          oldLineNumber: null,
          newLineNumber: 2,
        },
      ],
      added: 1,
      removed: 1,
      unchanged: 1,
      isIdentical: false,
    },
    validation: {
      valid: true,
      errors: [],
    },
    parseError: null,
    ...overrides,
  };
}

describe("ReviewWorkbench", () => {
  it("renders the empty state and staging folder instructions when no candidates are queued", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(makeJsonResponse({ candidates: [] }));

    render(<ReviewWorkbench />);

    expect(
      await screen.findByRole("heading", { name: /No staged candidates/i }),
    ).toBeTruthy();
    expect(screen.getByText(/src\/site\/content\/_staging\//i)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      "/_review/api/candidates",
      expect.anything(),
    );
  });

  it("renders queue items, provenance metadata, and filters by collection", async () => {
    const user = userEvent.setup();
    const serviceCandidate = makeCandidate();
    const newsCandidate = makeCandidate({
      filename: "2026-12-28-advisory.yaml",
      target: "news/storm-advisory.yaml",
      collection: "news",
      isNew: true,
      provenance: {
        sourceName: "Municipal Information Office",
        sourceUrl: "https://example.gov.ph/news/storm-advisory",
        sourceTier: "official-social",
        retrievedAt: "2026-12-27",
        excerpt: "Classes suspended tomorrow due to heavy rainfall.",
      },
      notes: "Posted on official municipal social page.",
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      makeJsonResponse({ candidates: [serviceCandidate, newsCandidate] }),
    );

    render(<ReviewWorkbench />);

    expect(
      await screen.findByRole("heading", {
        name: "services/birth-certificate.yaml",
      }),
    ).toBeTruthy();

    expect(screen.getAllByText("Update").length).toBeGreaterThan(0);
    expect(screen.getAllByText("New").length).toBeGreaterThan(0);
    expect(screen.getAllByText("primary-official").length).toBeGreaterThan(0);

    const sourceLink = screen.getByRole("link", {
      name: /example\.gov\.ph\/charter\/birth-certificate/i,
    });
    expect(sourceLink.getAttribute("href")).toBe(
      "https://example.gov.ph/charter/birth-certificate",
    );
    expect(sourceLink.getAttribute("target")).toBe("_blank");
    expect(sourceLink.getAttribute("rel")).toBe("noopener noreferrer");

    expect(
      screen.getByText(
        /Processing time is 15 minutes at the Local Civil Registrar\./i,
      ),
    ).toBeTruthy();
    expect(screen.getByText("2026-12-28")).toBeTruthy();
    expect(
      screen.getByText("Verified against the posted 2026 charter PDF."),
    ).toBeTruthy();

    const collectionSelect = screen.getByLabelText(/Filter by collection/i);
    await user.selectOptions(collectionSelect, "news");

    expect(
      await screen.findByRole("heading", { name: "news/storm-advisory.yaml" }),
    ).toBeTruthy();
    expect(screen.queryByText("services/birth-certificate.yaml")).toBeNull();
  });

  it("shows parseError banner, disables Approve & Write, and keeps Reject enabled for malformed candidates", async () => {
    const malformed = makeCandidate({
      filename: "broken.yaml",
      target: null,
      collection: null,
      format: null,
      provenance: null,
      notes: null,
      validation: {
        valid: false,
        errors: [{ path: "(parse)", message: "unexpected end of the stream" }],
      },
      parseError: "unexpected end of the stream",
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      makeJsonResponse({ candidates: [malformed] }),
    );

    render(<ReviewWorkbench />);

    expect(
      await screen.findByText(/unexpected end of the stream/i),
    ).toBeTruthy();

    const approveButton = screen.getByRole("button", {
      name: /Approve & Write/i,
    }) as HTMLButtonElement;
    const rejectButton = screen.getByRole("button", {
      name: /^Reject$/i,
    }) as HTMLButtonElement;

    expect(approveButton.disabled).toBe(true);
    expect(rejectButton.disabled).toBe(false);
  });

  it("validates inline editor changes via debounced POST /_review/api/validate and toggles Approve & Write", async () => {
    const user = userEvent.setup();
    const candidate = makeCandidate();

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(makeJsonResponse({ candidates: [candidate] }))
      .mockResolvedValueOnce(
        makeJsonResponse({
          valid: false,
          errors: [{ path: "title.en", message: "Required" }],
          diff: candidate.diff,
          currentText: candidate.currentText,
        }),
      )
      .mockResolvedValueOnce(
        makeJsonResponse({
          valid: true,
          errors: [],
          diff: candidate.diff,
          currentText: candidate.currentText,
        }),
      );

    render(<ReviewWorkbench />);

    await screen.findByRole("heading", {
      name: "services/birth-certificate.yaml",
    });

    await user.click(screen.getByRole("tab", { name: /Editor/i }));
    const editor = screen.getByLabelText(
      /Proposed file contents/i,
    ) as HTMLTextAreaElement;

    fireEvent.change(editor, {
      target: { value: "slug: birth-certificate\n" },
    });

    await waitFor(
      () => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/_review/api/validate",
          expect.objectContaining({
            method: "POST",
            body: JSON.stringify({
              target: "services/birth-certificate.yaml",
              rawText: "slug: birth-certificate\n",
            }),
          }),
        );
      },
      { timeout: 1500 },
    );

    expect(await screen.findByText(/title\.en/i)).toBeTruthy();
    expect(screen.getByText(/Required/i)).toBeTruthy();
    expect(
      (
        screen.getByRole("button", {
          name: /Approve & Write/i,
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);

    fireEvent.change(editor, {
      target: { value: "slug: birth-certificate\ntitle:\n  en: Birth Cert\n" },
    });

    await waitFor(
      () => {
        expect(
          (
            screen.getByRole("button", {
              name: /Approve & Write/i,
            }) as HTMLButtonElement
          ).disabled,
        ).toBe(false);
      },
      { timeout: 1500 },
    );
  });

  it("approves a candidate via POST /_review/api/approve, removes it from queue, and shows confirmation banner", async () => {
    const user = userEvent.setup();
    const candidate = makeCandidate();

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(makeJsonResponse({ candidates: [candidate] }))
      .mockResolvedValueOnce(
        makeJsonResponse({
          ok: true,
          writtenPath: "services/birth-certificate.yaml",
          deletedFilename: "2026-12-28-birth-cert.yaml",
        }),
      );

    render(<ReviewWorkbench />);

    await screen.findByRole("heading", {
      name: "services/birth-certificate.yaml",
    });

    await user.click(screen.getByRole("button", { name: /Approve & Write/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/_review/api/approve",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({
            filename: "2026-12-28-birth-cert.yaml",
            target: "services/birth-certificate.yaml",
            rawText: candidate.proposedText,
          }),
        }),
      );
    });

    const statusBanner = await screen.findByRole("status");
    expect(statusBanner.textContent).toContain(
      "services/birth-certificate.yaml",
    );
    expect(
      screen.getByRole("heading", { name: /No staged candidates/i }),
    ).toBeTruthy();
  });

  it("opens a confirmation dialog on Reject, posts to /_review/api/reject, and removes the item", async () => {
    const user = userEvent.setup();
    const candidate = makeCandidate();

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(makeJsonResponse({ candidates: [candidate] }))
      .mockResolvedValueOnce(
        makeJsonResponse({
          ok: true,
          deletedFilename: "2026-12-28-birth-cert.yaml",
        }),
      );

    render(<ReviewWorkbench />);

    await screen.findByRole("heading", {
      name: "services/birth-certificate.yaml",
    });

    await user.click(screen.getByRole("button", { name: /^Reject$/i }));

    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText(/2026-12-28-birth-cert\.yaml/i),
    ).toBeTruthy();

    await user.click(
      within(dialog).getByRole("button", { name: /Confirm Reject/i }),
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/_review/api/reject",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ filename: "2026-12-28-birth-cert.yaml" }),
        }),
      );
    });

    expect(
      await screen.findByRole("heading", { name: /No staged candidates/i }),
    ).toBeTruthy();
  });

  it("renders unsafe sourceUrl schemes (javascript:) as plain text instead of an anchor link", async () => {
    const xssCandidate = makeCandidate({
      provenance: {
        sourceName: "Untrusted Source",
        sourceUrl: "javascript:alert(1)",
        sourceTier: "news-civic",
        retrievedAt: "2026-12-28",
        excerpt: "Excerpt text.",
      },
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      makeJsonResponse({ candidates: [xssCandidate] }),
    );

    render(<ReviewWorkbench />);

    expect(await screen.findByText("javascript:alert(1)")).toBeTruthy();
    expect(
      screen.queryByRole("link", { name: /javascript:alert/i }),
    ).toBeNull();
  });

  it("keeps Approve & Write disabled when an earlier validation is aborted by a newer edit", async () => {
    const user = userEvent.setup();
    const candidate = makeCandidate();

    let validateCallCount = 0;
    const secondValidation: { resolve: ((res: Response) => void) | null } = {
      resolve: null,
    };

    vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/_review/api/candidates") {
        return Promise.resolve(makeJsonResponse({ candidates: [candidate] }));
      }
      if (url === "/_review/api/validate") {
        validateCallCount += 1;
        if (validateCallCount === 1) {
          return new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              reject(new DOMException("Aborted", "AbortError"));
            });
          });
        }
        return new Promise<Response>((resolve) => {
          secondValidation.resolve = resolve;
        });
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });

    render(<ReviewWorkbench />);

    await screen.findByRole("heading", {
      name: "services/birth-certificate.yaml",
    });

    await user.click(screen.getByRole("tab", { name: /Editor/i }));
    const editor = screen.getByLabelText(
      /Proposed file contents/i,
    ) as HTMLTextAreaElement;

    fireEvent.change(editor, {
      target: { value: "slug: birth-certificate\nfee: PHP 200\n" },
    });

    await waitFor(
      () => {
        expect(validateCallCount).toBe(1);
      },
      { timeout: 1500 },
    );

    // Trigger second edit while first validation is in flight (aborting first)
    fireEvent.change(editor, {
      target: { value: "slug: birth-certificate\nfee: PHP 250\n" },
    });

    // Wait briefly for aborted first promise's .finally() to settle
    await new Promise((resolve) => setTimeout(resolve, 50));

    const approveButton = screen.getByRole("button", {
      name: /Approve & Write/i,
    }) as HTMLButtonElement;
    expect(approveButton.disabled).toBe(true);
    expect(screen.getByText(/Validating…/i)).toBeTruthy();

    await waitFor(
      () => {
        expect(validateCallCount).toBe(2);
      },
      { timeout: 1500 },
    );
    expect(approveButton.disabled).toBe(true);

    secondValidation.resolve?.(
      makeJsonResponse({
        valid: true,
        errors: [],
        diff: candidate.diff,
        currentText: candidate.currentText,
      }),
    );

    await waitFor(() => {
      expect(approveButton.disabled).toBe(false);
    });
  });
});
