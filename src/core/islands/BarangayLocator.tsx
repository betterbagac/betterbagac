import { type Lang, tChrome } from "@core/i18n/chrome";
import { Button } from "@core/islands/ui/button";
import {
  AlertCircle,
  CheckCircle2,
  LocateFixed,
  MapPin,
  RotateCw,
} from "lucide-react";
import * as React from "react";

export interface BarangayLocatorProps {
  lang: Lang;
  endpoint: string;
  municipalityName: string;
  province: string;
  variant?: "inline" | "hero";
}

interface BarangayMatch {
  name: string;
  city: string;
  province: string;
}

type LocatorState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "inMunicipality"; barangayName: string }
  | { status: "outsideMunicipality"; location: string }
  | { status: "outsideCountry" }
  | { status: "permissionDenied" }
  | { status: "unsupported" }
  | { status: "unavailable" };

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseBarangay(payload: unknown): BarangayMatch | null {
  if (!isRecord(payload) || !isRecord(payload.barangay)) return null;
  const { name, city, province } = payload.barangay;
  if (typeof name !== "string" || name.trim().length === 0) return null;
  if (typeof city !== "string" || typeof province !== "string") return null;
  return { name: name.trim(), city: city.trim(), province: province.trim() };
}

function formatLocation(barangay: BarangayMatch): string {
  const parts: string[] = [`Brgy. ${barangay.name}`];
  if (barangay.city.length > 0) parts.push(barangay.city);
  if (barangay.province.length > 0) parts.push(barangay.province);
  return parts.join(", ");
}

function responseIsOk(response: Response): boolean {
  if (response.ok === false) return false;
  if (typeof response.status === "number" && response.status >= 400) {
    return false;
  }
  return true;
}

export function BarangayLocator({
  lang,
  endpoint,
  municipalityName,
  province,
  variant = "inline",
}: BarangayLocatorProps) {
  const [state, setState] = React.useState<LocatorState>({ status: "idle" });
  const requestSeqRef = React.useRef(0);
  const abortRef = React.useRef<AbortController | null>(null);

  React.useEffect(() => {
    return () => {
      requestSeqRef.current += 1;
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, []);

  const lookup = React.useCallback(
    async (latitude: number, longitude: number, seq: number) => {
      const controller = new AbortController();
      abortRef.current = controller;
      const separator = endpoint.includes("?") ? "&" : "?";
      const url =
        `${endpoint}${separator}lat=${encodeURIComponent(String(latitude))}` +
        `&lng=${encodeURIComponent(String(longitude))}`;

      try {
        const response = await fetch(url, { signal: controller.signal });
        if (requestSeqRef.current !== seq) return;
        if (response.status === 404) {
          setState({ status: "outsideCountry" });
          return;
        }
        if (!responseIsOk(response)) {
          setState({ status: "unavailable" });
          return;
        }

        let payload: unknown;
        try {
          payload = await response.json();
        } catch {
          if (requestSeqRef.current === seq) {
            setState({ status: "unavailable" });
          }
          return;
        }
        if (requestSeqRef.current !== seq) return;

        const barangay = parseBarangay(payload);
        if (!barangay) {
          setState({ status: "unavailable" });
          return;
        }

        const cityMatches =
          normalize(barangay.city) === normalize(municipalityName);
        const provinceMatches =
          barangay.province.length === 0 ||
          normalize(barangay.province) === normalize(province);

        if (cityMatches && provinceMatches) {
          setState({
            status: "inMunicipality",
            barangayName: barangay.name,
          });
        } else {
          setState({
            status: "outsideMunicipality",
            location: formatLocation(barangay),
          });
        }
      } catch {
        if (requestSeqRef.current === seq) {
          setState({ status: "unavailable" });
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [endpoint, municipalityName, province],
  );

  const checkLocation = React.useCallback(() => {
    const seq = ++requestSeqRef.current;
    abortRef.current?.abort();
    abortRef.current = null;

    if (
      typeof navigator === "undefined" ||
      !("geolocation" in navigator) ||
      !navigator.geolocation
    ) {
      setState({ status: "unsupported" });
      return;
    }

    setState({ status: "checking" });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (requestSeqRef.current !== seq) return;
        void lookup(position.coords.latitude, position.coords.longitude, seq);
      },
      (error) => {
        if (requestSeqRef.current !== seq) return;
        setState(
          error && error.code === 1
            ? { status: "permissionDenied" }
            : { status: "unavailable" },
        );
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 0 },
    );
  }, [lookup]);

  const isChecking = state.status === "checking";
  const isSuccess =
    state.status === "inMunicipality" ||
    state.status === "outsideMunicipality" ||
    state.status === "outsideCountry";
  const isUnsupported = state.status === "unsupported";

  let buttonLabel = tChrome(lang, "locator.checkButton");
  if (isChecking) buttonLabel = tChrome(lang, "locator.checking");
  else if (isSuccess) buttonLabel = tChrome(lang, "locator.checkAgain");
  else if (
    state.status === "permissionDenied" ||
    state.status === "unavailable"
  ) {
    buttonLabel = tChrome(lang, "common.retry");
  }

  const isHero = variant === "hero";
  const hasStatus = state.status !== "idle" && state.status !== "checking";

  return (
    <div
      className={
        isHero
          ? "rounded-[var(--radius-container)] border border-[var(--hero-border)] bg-surface px-4 py-3"
          : "mt-4 border-t border-border pt-4"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        {!isUnsupported ? (
          <Button
            variant="outline"
            size="sm"
            className="min-h-[44px] shrink-0 text-xs sm:min-h-[36px]"
            onClick={checkLocation}
            disabled={isChecking}
          >
            {isChecking || state.status === "idle" ? (
              <LocateFixed
                className={`h-4 w-4 shrink-0${isChecking ? " animate-pulse" : ""}`}
                aria-hidden="true"
              />
            ) : (
              <RotateCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            {buttonLabel}
          </Button>
        ) : null}

        <p
          className={
            isHero
              ? "min-w-0 flex-1 text-xs leading-relaxed text-ink-muted"
              : "mt-0 max-w-prose text-xs leading-relaxed text-ink-muted"
          }
        >
          {tChrome(lang, "locator.privacyHint")}
        </p>
      </div>

      <div aria-live="polite" className={hasStatus ? "mt-2.5" : undefined}>
        {state.status === "inMunicipality" ? (
          <div className="flex items-start gap-2 rounded-[var(--radius-container)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] px-3 py-2.5 text-sm text-ink">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]"
              aria-hidden="true"
            />
            <p className="font-medium">
              {tChrome(lang, "locator.inMunicipality", {
                municipality: municipalityName,
                barangay: state.barangayName,
              })}
            </p>
          </div>
        ) : null}

        {state.status === "outsideMunicipality" ||
        state.status === "outsideCountry" ? (
          <div className="flex items-start gap-2 rounded-[var(--radius-container)] border border-border bg-band/50 px-3 py-2.5 text-sm text-ink">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              {state.status === "outsideMunicipality"
                ? tChrome(lang, "locator.outsideMunicipality", {
                    municipality: municipalityName,
                    location: state.location,
                  })
                : tChrome(lang, "locator.outsideCountry", {
                    municipality: municipalityName,
                  })}
            </p>
          </div>
        ) : null}

        {state.status === "permissionDenied" ? (
          <div className="flex items-start gap-2 rounded-[var(--radius-container)] border border-[var(--status-alert-border)] bg-[var(--status-alert-soft)] px-3 py-2.5 text-sm text-ink">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-alert)]"
              aria-hidden="true"
            />
            <p>{tChrome(lang, "locator.permissionDenied")}</p>
          </div>
        ) : null}

        {state.status === "unsupported" ? (
          <div className="flex items-start gap-2 rounded-[var(--radius-container)] border border-border bg-band/50 px-3 py-2.5 text-sm text-ink">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p>{tChrome(lang, "locator.unsupported")}</p>
          </div>
        ) : null}

        {state.status === "unavailable" ? (
          <div className="flex items-start gap-2 rounded-[var(--radius-container)] border border-[var(--status-alert-border)] bg-[var(--status-alert-soft)] px-3 py-2.5 text-sm text-ink">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-alert)]"
              aria-hidden="true"
            />
            <p>{tChrome(lang, "locator.unavailable")}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default BarangayLocator;
