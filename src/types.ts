/** Types for the Deckodex Public TCG API (v1): https://deckodex.com/developers */

export interface PublicGameEndpoints {
  cards?: string;
  sets?: string;
  meta?: string;
}

export interface PublicGameEntry {
  id: string;
  name: string;
  unreleased: boolean;
  url: string;
  endpoints: PublicGameEndpoints;
}

export interface PublicGamesResponse {
  version: string;
  attribution: string;
  docs: string;
  games: PublicGameEntry[];
}

export interface PublicPrint {
  cardId: string;
  rarity: string | null;
  setCode: string | null;
  setName: string | null;
  isAltArt: boolean;
  imageUrl: string | null;
}

export interface PublicCard {
  cardNumber: string;
  name: string;
  type: string;
  color: string | null;
  cost: number | null;
  url: string;
  isSpoiler: boolean;
  hasFaq: boolean;
  effect: string | null;
  keywords: string[];
  triggers: string[];
  prints: PublicPrint[];
  // Game-specific stat columns (only present on games that use them)
  lv?: number;
  ap?: number;
  hp?: number;
  zone?: string;
  trait?: string;
  link?: string;
  sourceTitle?: string;
  block?: string;
  aliases?: string[];
  dmg?: number;
  pow?: number;
  life?: number;
  supportCost?: number;
  ram?: number;
  power?: number;
  isEddiable?: boolean;
  traits?: string[];
}

export interface PublicCardsResponse {
  version: string;
  attribution: string;
  game: string;
  count: number;
  cards: PublicCard[];
}

export interface PublicSet {
  code: string;
  name: string;
  type: string;
  releaseDate: string;
  cardCount: number;
  url: string;
}

export interface PublicSetsResponse {
  version: string;
  attribution: string;
  game: string;
  count: number;
  sets: PublicSet[];
}

export interface PublicMetaArchetype {
  name: string;
  slug: string;
  tier: string | null;
  deckCount: number;
  metaSharePct: number;
  topCutSharePct: number;
  firstPlaceCount: number;
  top8Count: number;
  avgPlacing: number | null;
  colors: string[];
  url: string;
}

export interface PublicMetaResponse {
  version: string;
  attribution: string;
  game: string;
  format: string;
  availableFormats: string[];
  snapshotDate: string;
  deckTotal: number;
  url: string;
  archetypes: PublicMetaArchetype[];
}

export interface FetchCardsOptions {
  /** Filter by set code or reprint set tag (e.g. "GD06", "MS01", "SC01"). */
  set?: string;
  /** Filter by card type (case-insensitive, e.g. "UNIT", "Legend"). */
  type?: string;
  /** Substring search across card name, card number, and effect text. */
  q?: string;
  /** Override base URL (defaults to "https://deckodex.com"). */
  baseUrl?: string;
  /** Custom fetch implementation (defaults to globalThis.fetch). */
  fetch?: typeof globalThis.fetch;
  signal?: AbortSignal;
}

export interface FetchOptions {
  /** Override base URL (defaults to "https://deckodex.com"). */
  baseUrl?: string;
  /** Custom fetch implementation (defaults to globalThis.fetch). */
  fetch?: typeof globalThis.fetch;
  signal?: AbortSignal;
}

export interface FetchMetaOptions extends FetchOptions {
  /** Optional format code (e.g. "GD05", "MS01"). Defaults to the latest format. */
  format?: string;
}
