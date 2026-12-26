import { type Lang, tChrome } from "@core/i18n/chrome";
import { Badge } from "@core/islands/ui/badge";
import { Button } from "@core/islands/ui/button";
import * as React from "react";

export interface LiveStatusBarProps {
  lang: Lang;
  latitude: number;
  longitude: number;
  locationLabel: string;
  quoteCurrency?: string;
}

interface WeatherReading {
  temperatureC: number;
  condition: string;
  observedAt?: string;
}

interface ExchangeReading {
  rate: number;
  quote: string;
  publishedAt?: string;
}

type LiveState =
  | { status: "loading" }
  | {
      status: "live";
      weather: WeatherReading | null;
      exchange: ExchangeReading | null;
    }
  | { status: "error" };

const FETCH_TIMEOUT_MS = 10_000;

const WEATHER_CONDITIONS_EN: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Light rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Heavy freezing rain",
  71: "Light snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Light showers",
  81: "Moderate showers",
  82: "Violent showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Severe thunderstorm",
};

const WEATHER_CONDITIONS_FIL: Record<number, string> = {
  0: "Maaliwalas ang langit",
  1: "Halos maaliwalas",
  2: "Bahagyang maulap",
  3: "Maulap",
  45: "Mahamog",
  48: "Mahamog na may yelo",
  51: "Mahinang ambon",
  53: "Katamtamang ambon",
  55: "Malakas na ambon",
  56: "Mahinang nagyeyelong ambon",
  57: "Malakas na nagyeyelong ambon",
  61: "Mahinang ulan",
  63: "Katamtamang ulan",
  65: "Malakas na ulan",
  66: "Nagyeyelong ulan",
  67: "Malakas na nagyeyelong ulan",
  71: "Mahinang niyebe",
  73: "Katamtamang niyebe",
  75: "Malakas na niyebe",
  80: "Mahinang pag-ulan",
  81: "Katamtamang pag-ulan",
  82: "Malakas na pag-ulan",
  95: "Unos",
  96: "Unos na may yelo",
  99: "Matinding unos",
};

function weatherConditionLabel(code: number, lang: Lang): string {
  const conditions =
    lang === "fil" ? WEATHER_CONDITIONS_FIL : WEATHER_CONDITIONS_EN;
  if (conditions[code]) return conditions[code];
  return lang === "fil" ? "Kasalukuyang kondisyon" : "Current conditions";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function responseIsOk(response: Response): boolean {
  if (response.ok === false) return false;
  if (typeof response.status === "number" && response.status >= 400) {
    return false;
  }
  return true;
}

function parseWeather(input: unknown, lang: Lang): WeatherReading | null {
  if (!isRecord(input)) return null;
  const current = isRecord(input.current)
    ? input.current
    : isRecord(input.current_weather)
      ? input.current_weather
      : null;
  if (!current) return null;

  const temperature = current.temperature_2m ?? current.temperature;
  if (typeof temperature !== "number" || !Number.isFinite(temperature)) {
    return null;
  }

  const rawCode = current.weather_code ?? current.weathercode;
  const code = typeof rawCode === "number" ? rawCode : 0;
  const condition = weatherConditionLabel(code, lang);
  const observedAt =
    typeof current.time === "string" && current.time.trim().length > 0
      ? current.time.replace("T", " ")
      : undefined;

  return {
    temperatureC: temperature,
    condition,
    ...(observedAt ? { observedAt } : {}),
  };
}

function parseExchange(
  input: unknown,
  quoteCurrency: string,
): ExchangeReading | null {
  if (!isRecord(input) || !isRecord(input.rates)) return null;
  const rawRate = input.rates[quoteCurrency];
  if (
    typeof rawRate !== "number" ||
    !Number.isFinite(rawRate) ||
    rawRate <= 0
  ) {
    return null;
  }
  const publishedAt =
    typeof input.date === "string" && input.date.trim().length > 0
      ? input.date
      : undefined;
  return {
    rate: rawRate,
    quote: quoteCurrency,
    ...(publishedAt ? { publishedAt } : {}),
  };
}

function formatRate(rate: number): string {
  return rate.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function LiveStatusBar({
  lang,
  latitude,
  longitude,
  locationLabel,
  quoteCurrency = "PHP",
}: LiveStatusBarProps) {
  const [state, setState] = React.useState<LiveState>({ status: "loading" });
  const abortRef = React.useRef<AbortController | null>(null);
  const requestSeqRef = React.useRef(0);
  const timeoutRef = React.useRef<number | null>(null);
  const normalizedQuote =
    quoteCurrency.trim().length > 0
      ? quoteCurrency.trim().toUpperCase()
      : "PHP";

  const startFetch = React.useCallback(() => {
    abortRef.current?.abort();
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    requestSeqRef.current += 1;
    const requestSeq = requestSeqRef.current;
    const isCurrent = () => requestSeqRef.current === requestSeq;
    let rejectTimeout: ((error: Error) => void) | null = null;
    const timeoutPromise = new Promise<never>((_, reject) => {
      rejectTimeout = reject;
    });
    const timeoutId = window.setTimeout(() => {
      controller.abort();
      rejectTimeout?.(new Error("Live data request timed out"));
    }, FETCH_TIMEOUT_MS);
    timeoutRef.current = timeoutId;
    setState({ status: "loading" });

    const load = async () => {
      try {
        const weatherUrl =
          "https://api.open-meteo.com/v1/forecast" +
          `?latitude=${encodeURIComponent(String(latitude))}` +
          `&longitude=${encodeURIComponent(String(longitude))}` +
          "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code" +
          "&timezone=Asia%2FManila";
        const exchangeUrl =
          "https://api.frankfurter.dev/v1/latest" +
          `?base=USD&symbols=${encodeURIComponent(normalizedQuote)}`;

        const weatherRequest = (async (): Promise<WeatherReading> => {
          const response = await fetch(weatherUrl, {
            signal: controller.signal,
          });
          if (!responseIsOk(response)) {
            throw new Error("Weather request failed");
          }
          const weather = parseWeather(
            (await response.json()) as unknown,
            lang,
          );
          if (!weather) {
            throw new Error("Weather response was not recognized");
          }
          return weather;
        })();

        const exchangeRequest = (async (): Promise<ExchangeReading> => {
          const response = await fetch(exchangeUrl, {
            signal: controller.signal,
          });
          if (!responseIsOk(response)) {
            throw new Error("Exchange request failed");
          }
          const exchange = parseExchange(
            (await response.json()) as unknown,
            normalizedQuote,
          );
          if (!exchange) {
            throw new Error("Exchange response was not recognized");
          }
          return exchange;
        })();

        const [weatherResult, exchangeResult] = await Promise.race([
          Promise.allSettled([weatherRequest, exchangeRequest]),
          timeoutPromise,
        ]);

        const weather =
          weatherResult.status === "fulfilled" ? weatherResult.value : null;
        const exchange =
          exchangeResult.status === "fulfilled" ? exchangeResult.value : null;

        if (isCurrent()) {
          if (!weather && !exchange) {
            setState({ status: "error" });
          } else {
            setState({ status: "live", weather, exchange });
          }
        }
      } catch {
        if (isCurrent()) {
          setState({ status: "error" });
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (timeoutRef.current === timeoutId) {
          timeoutRef.current = null;
        }
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    };

    void load();
  }, [lang, latitude, longitude, normalizedQuote]);

  React.useEffect(() => {
    startFetch();
    return () => {
      requestSeqRef.current += 1;
      abortRef.current?.abort();
      abortRef.current = null;
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [startFetch]);

  return (
    <section
      aria-label={tChrome(lang, "live.title")}
      className="rounded-[var(--radius-container)] border border-border bg-card p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold text-ink">
          {tChrome(lang, "live.title")}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-ink-muted">
            {locationLabel}
          </span>
          {state.status === "live" ? (
            <Badge variant="verified">{tChrome(lang, "live.live")}</Badge>
          ) : null}
        </div>
      </div>

      <div className="mt-3 min-h-[7rem]">
        {state.status === "loading" ? (
          <p
            role="status"
            aria-live="polite"
            className="text-sm text-ink-muted"
          >
            {tChrome(lang, "live.fetching")}
          </p>
        ) : null}

        {state.status === "error" ? (
          <div role="alert" className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[var(--status-alert)]">
                {tChrome(lang, "live.unavailable")}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="min-h-[36px]"
                onClick={() => startFetch()}
              >
                {tChrome(lang, "live.retry")}
              </Button>
            </div>
            <p className="text-xs leading-relaxed text-ink-muted">
              {tChrome(lang, "live.offline")}
            </p>
          </div>
        ) : null}

        {state.status === "live" ? (
          <div
            role="status"
            aria-live="polite"
            className="grid gap-3 sm:grid-cols-2"
          >
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-ink-muted">
                {tChrome(lang, "live.weather")}
              </p>
              {state.weather ? (
                <>
                  <div className="mt-1 flex flex-wrap items-baseline gap-2">
                    <span className="font-display text-2xl font-semibold tabular-nums text-ink">
                      {tChrome(lang, "live.temperature", {
                        temp: Math.round(state.weather.temperatureC),
                      })}
                    </span>
                    <span className="text-sm text-ink-muted">
                      {state.weather.condition}
                    </span>
                  </div>
                  {state.weather.observedAt ? (
                    <p className="mt-1 font-mono text-xs text-ink-muted">
                      <time
                        dateTime={state.weather.observedAt.replace(" ", "T")}
                      >
                        {tChrome(lang, "live.observedAt", {
                          time: state.weather.observedAt,
                        })}
                      </time>
                    </p>
                  ) : null}
                </>
              ) : (
                <div role="alert" className="mt-2 space-y-2">
                  <p className="text-sm font-semibold text-[var(--status-alert)]">
                    {tChrome(lang, "live.unavailable")}
                  </p>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {tChrome(lang, "live.weatherError")}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-[36px]"
                    onClick={() => startFetch()}
                  >
                    {tChrome(lang, "live.retry")}
                  </Button>
                </div>
              )}
            </div>

            <div>
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-ink-muted">
                {tChrome(lang, "live.currency")}
              </p>
              {state.exchange ? (
                <>
                  <p className="mt-1 font-display text-xl font-semibold tabular-nums text-ink">
                    {tChrome(lang, "live.rate", {
                      rate: formatRate(state.exchange.rate),
                    })}
                  </p>
                  {state.exchange.publishedAt ? (
                    <p className="mt-1 font-mono text-xs text-ink-muted">
                      <time dateTime={state.exchange.publishedAt}>
                        {tChrome(lang, "live.updatedAt", {
                          time: state.exchange.publishedAt,
                        })}
                      </time>
                    </p>
                  ) : null}
                </>
              ) : (
                <div role="alert" className="mt-2 space-y-2">
                  <p className="text-sm font-semibold text-[var(--status-alert)]">
                    {tChrome(lang, "live.unavailable")}
                  </p>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {tChrome(lang, "live.currencyError")}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-[36px]"
                    onClick={() => startFetch()}
                  >
                    {tChrome(lang, "live.retry")}
                  </Button>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default LiveStatusBar;
