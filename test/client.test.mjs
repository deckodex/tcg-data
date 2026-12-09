import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { DeckodexApiError, DeckodexClient, fetchCards, fetchGames, fetchMeta, fetchSets } from "../dist/index.js";

const ROOT = resolve(import.meta.dirname, "..");

function mockFetch(routes) {
  return async (input) => {
    const url = String(input);
    const hit = routes[url];
    if (!hit) {
      return new Response(JSON.stringify({ error: "Not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify(hit), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
}

describe("@deckodex/tcg-data client", () => {
  it("fetches games, filtered cards, sets and meta", async () => {
    const f = mockFetch({
      "https://deckodex.com/api/v1/games": {
        version: "v1",
        attribution: "Deckodex",
        docs: "https://deckodex.com/developers",
        games: [{ id: "cyberpunk", name: "Cyberpunk TCG", unreleased: false, url: "https://deckodex.com/cyberpunk", endpoints: { cards: "https://deckodex.com/api/v1/cyberpunk/cards" } }],
      },
      "https://deckodex.com/api/v1/cyberpunk/cards?set=MS01&q=smasher": {
        version: "v1",
        attribution: "Deckodex",
        game: "cyberpunk",
        count: 1,
        cards: [{ cardNumber: "MS01-001", name: "Adam Smasher", type: "Legend", color: "Red", cost: 9, url: "https://deckodex.com/cyberpunk/card/MS01-001", isSpoiler: false, hasFaq: false, effect: null, keywords: [], triggers: [], prints: [] }],
      },
      "https://deckodex.com/api/v1/cyberpunk/sets": {
        version: "v1",
        attribution: "Deckodex",
        game: "cyberpunk",
        count: 1,
        sets: [{ code: "MS01", name: "Welcome to Night City", type: "booster", releaseDate: "2026-11-06", cardCount: 152, url: "https://deckodex.com/cyberpunk/set/ms01" }],
      },
      "https://deckodex.com/api/v1/cyberpunk/meta?format=MS01": {
        version: "v1",
        attribution: "Deckodex",
        game: "cyberpunk",
        format: "MS01",
        availableFormats: ["MS01"],
        snapshotDate: "2026-12-09",
        deckTotal: 15,
        url: "https://deckodex.com/cyberpunk/meta/MS01",
        archetypes: [],
      },
    });

    const games = await fetchGames({ fetch: f });
    assert.equal(games.games[0].id, "cyberpunk");

    const cards = await fetchCards("cyberpunk", { set: "MS01", q: "smasher", fetch: f });
    assert.equal(cards.count, 1);
    assert.equal(cards.cards[0].cardNumber, "MS01-001");

    const sets = await fetchSets("cyberpunk", { fetch: f });
    assert.equal(sets.sets[0].code, "MS01");

    const client = new DeckodexClient({ fetch: f });
    const meta = await client.meta("cyberpunk", { format: "MS01" });
    assert.equal(meta.format, "MS01");
  });

  it("throws DeckodexApiError with status on 404", async () => {
    const f = mockFetch({});
    await assert.rejects(
      () => fetchSets("naruto", { fetch: f }),
      (err) => err instanceof DeckodexApiError && err.status === 404,
    );
  });

  it("ships valid synced data snapshots when data/games.json exists", () => {
    const gamesPath = join(ROOT, "data", "games.json");
    if (!existsSync(gamesPath)) return;
    const games = JSON.parse(readFileSync(gamesPath, "utf8"));
    assert.ok(Array.isArray(games.games) && games.games.length >= 3);
    for (const g of games.games) {
      const cardsPath = join(ROOT, "data", g.id, "cards.json");
      assert.ok(existsSync(cardsPath), `missing ${cardsPath}`);
      const cards = JSON.parse(readFileSync(cardsPath, "utf8"));
      assert.equal(cards.game, g.id);
      assert.ok(cards.cards.length > 0, `empty cards for ${g.id}`);
    }
  });
});
