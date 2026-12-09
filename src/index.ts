import type {
  FetchCardsOptions,
  FetchMetaOptions,
  FetchOptions,
  PublicCardsResponse,
  PublicGamesResponse,
  PublicMetaResponse,
  PublicSetsResponse,
} from "./types.js";

export * from "./types.js";

export const DEFAULT_BASE_URL = "https://deckodex.com";

export class DeckodexApiError extends Error {
  readonly status: number;
  readonly url: string;

  constructor(status: number, url: string, message?: string) {
    super(message ?? `Deckodex API request failed (${status}): ${url}`);
    this.name = "DeckodexApiError";
    this.status = status;
    this.url = url;
  }
}

async function requestJson<T>(url: string, opts?: FetchOptions): Promise<T> {
  const fetcher = opts?.fetch ?? globalThis.fetch;
  const res = await fetcher(url, {
    headers: { Accept: "application/json" },
    signal: opts?.signal,
  });
  if (!res.ok) {
    let detail: string | undefined;
    try {
      const body = (await res.json()) as { error?: string };
      if (typeof body?.error === "string") detail = body.error;
    } catch {
      // ignore non-JSON error body
    }
    throw new DeckodexApiError(res.status, url, detail);
  }
  return (await res.json()) as T;
}

function normalizeBase(baseUrl?: string): string {
  return (baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
}

/** List every live TCG supported on Deckodex along with its active v1 endpoints. */
export function fetchGames(opts?: FetchOptions): Promise<PublicGamesResponse> {
  return requestJson<PublicGamesResponse>(`${normalizeBase(opts?.baseUrl)}/api/v1/games`, opts);
}

/** Fetch cards for any supported game (e.g. "gundam", "cyberpunk", "naruto"). */
export function fetchCards(game: string, opts?: FetchCardsOptions): Promise<PublicCardsResponse> {
  const url = new URL(`${normalizeBase(opts?.baseUrl)}/api/v1/${encodeURIComponent(game)}/cards`);
  if (opts?.set) url.searchParams.set("set", opts.set);
  if (opts?.type) url.searchParams.set("type", opts.type);
  if (opts?.q) url.searchParams.set("q", opts.q);
  return requestJson<PublicCardsResponse>(url.toString(), opts);
}

/** Fetch booster sets, starter decks and expansions for a game that publishes sets. */
export function fetchSets(game: string, opts?: FetchOptions): Promise<PublicSetsResponse> {
  return requestJson<PublicSetsResponse>(
    `${normalizeBase(opts?.baseUrl)}/api/v1/${encodeURIComponent(game)}/sets`,
    opts,
  );
}

/** Fetch the latest tournament meta tier-list snapshot for a game (or a specific format). */
export function fetchMeta(game: string, opts?: FetchMetaOptions): Promise<PublicMetaResponse> {
  const url = new URL(`${normalizeBase(opts?.baseUrl)}/api/v1/${encodeURIComponent(game)}/meta`);
  if (opts?.format) url.searchParams.set("format", opts.format);
  return requestJson<PublicMetaResponse>(url.toString(), opts);
}

/** Reusable client bound to a base URL and optional custom fetch implementation. */
export class DeckodexClient {
  readonly baseUrl: string;
  private readonly customFetch?: typeof globalThis.fetch;

  constructor(opts?: { baseUrl?: string; fetch?: typeof globalThis.fetch }) {
    this.baseUrl = normalizeBase(opts?.baseUrl);
    this.customFetch = opts?.fetch;
  }

  games(signal?: AbortSignal): Promise<PublicGamesResponse> {
    return fetchGames({ baseUrl: this.baseUrl, fetch: this.customFetch, signal });
  }

  cards(
    game: string,
    filters?: Omit<FetchCardsOptions, "baseUrl" | "fetch">,
  ): Promise<PublicCardsResponse> {
    return fetchCards(game, { ...filters, baseUrl: this.baseUrl, fetch: this.customFetch });
  }

  sets(game: string, signal?: AbortSignal): Promise<PublicSetsResponse> {
    return fetchSets(game, { baseUrl: this.baseUrl, fetch: this.customFetch, signal });
  }

  meta(
    game: string,
    opts?: Omit<FetchMetaOptions, "baseUrl" | "fetch">,
  ): Promise<PublicMetaResponse> {
    return fetchMeta(game, { ...opts, baseUrl: this.baseUrl, fetch: this.customFetch });
  }
}
