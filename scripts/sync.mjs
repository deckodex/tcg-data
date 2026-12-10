#!/usr/bin/env node
/**
 * Sync open TCG datasets for every live game published by https://deckodex.com/api/v1/games.
 *
 * Zero database credentials required — pulls strictly from the public read-only v1 API,
 * writes per-game JSON / JSONL / CSV snapshots + per-game READMEs, refreshes root README.md,
 * package.json subpath exports, and huggingface/README.md dataset configs.
 *
 * Usage:
 *   node scripts/sync.mjs [--base-url https://deckodex.com]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const DATA_DIR = join(ROOT, "data");

function argValue(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

const BASE_URL = argValue("--base-url", process.env.DECKODEX_API_URL || "https://deckodex.com").replace(/\/+$/, "");

async function getJson(url) {
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "deckodex-tcg-data-sync/1.0 (+https://github.com/deckodex/tcg-data)",
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res.json();
}

function writeJson(filePath, data) {
  writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function csvCell(v) {
  if (v === null || v === undefined) return "";
  const s = Array.isArray(v) ? v.join("; ") : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function cardsToCsv(cards) {
  const optionalCols = [
    "lv", "ap", "hp", "zone", "trait", "link", "sourceTitle", "block",
    "dmg", "pow", "life", "supportCost", "ram", "power", "isEddiable", "traits",
  ].filter((col) => cards.some((c) => c[col] !== undefined && c[col] !== null));

  const headers = [
    "cardNumber", "name", "type", "color", "cost",
    ...optionalCols,
    "keywords", "triggers", "effect", "isSpoiler", "hasFaq",
    "printCount", "defaultRarity", "defaultSetCode", "defaultImageUrl", "url",
  ];

  const lines = [headers.join(",")];
  for (const c of cards) {
    const firstPrint = c.prints?.[0];
    const row = [
      c.cardNumber, c.name, c.type, c.color, c.cost,
      ...optionalCols.map((col) => c[col]),
      c.keywords, c.triggers, c.effect, c.isSpoiler, c.hasFaq,
      c.prints?.length ?? 0,
      firstPrint?.rarity ?? "",
      firstPrint?.setCode ?? "",
      firstPrint?.imageUrl ?? "",
      c.url,
    ];
    lines.push(row.map(csvCell).join(","));
  }
  return `${lines.join("\n")}\n`;
}

function cardsToJsonl(gameId, cards) {
  // Normalized flat schema so Hugging Face Parquet/JSONL splits stay clean and queryable.
  return (
    cards
      .map((c) => {
        const firstPrint = c.prints?.[0];
        return JSON.stringify({
          game: gameId,
          cardNumber: c.cardNumber,
          name: c.name,
          type: c.type,
          color: c.color ?? null,
          cost: c.cost ?? null,
          effect: c.effect ?? null,
          keywords: c.keywords ?? [],
          triggers: c.triggers ?? [],
          traits: c.traits ?? (c.trait ? [c.trait] : []),
          isSpoiler: Boolean(c.isSpoiler),
          hasFaq: Boolean(c.hasFaq),
          defaultRarity: firstPrint?.rarity ?? null,
          defaultSetCode: firstPrint?.setCode ?? null,
          defaultImageUrl: firstPrint?.imageUrl ?? null,
          url: c.url,
          statsJson: JSON.stringify({
            lv: c.lv ?? null,
            ap: c.ap ?? null,
            hp: c.hp ?? null,
            zone: c.zone ?? null,
            link: c.link ?? null,
            sourceTitle: c.sourceTitle ?? null,
            block: c.block ?? null,
            dmg: c.dmg ?? null,
            pow: c.pow ?? null,
            life: c.life ?? null,
            supportCost: c.supportCost ?? null,
            ram: c.ram ?? null,
            power: c.power ?? null,
            isEddiable: c.isEddiable ?? null,
          }),
          printsCount: c.prints?.length ?? 0,
        });
      })
      .join("\n") + "\n"
  );
}

function buildGameReadme(game, stats) {
  const files = [
    "- [`cards.json`](./cards.json): cards and prints",
    "- [`cards.csv`](./cards.csv): flat CSV card table",
    "- [`cards.jsonl`](./cards.jsonl): line-delimited JSON",
    stats.hasSets ? "- [`sets.json`](./sets.json): sets, release dates and card counts" : null,
    stats.hasMeta ? "- [`meta.json`](./meta.json): latest tournament tier list snapshot" : null,
  ].filter(Boolean);

  return `# ${game.name} Open Dataset

Updated weekly from [${game.name} on Deckodex](${game.url}) ([API docs](${BASE_URL}/developers)).

- **Cards:** ${stats.cards.toLocaleString("en-US")}
${stats.hasSets ? `- **Sets:** ${stats.sets}\n` : ""}${stats.metaLabel !== "—" ? `- **Latest Meta:** ${stats.metaLabel}\n` : ""}- **API:** \`${game.endpoints.cards}\`

## Files

${files.join("\n")}

## Quick usage

\`\`\`ts
import { fetchCards } from "@deckodex/tcg-data";
const { cards } = await fetchCards("${game.id}");
\`\`\`

\`\`\`python
from deckodex import fetch_cards
data = fetch_cards("${game.id}")
print(data["count"])
\`\`\`

Every card, set and archetype record includes its canonical \`url\` on Deckodex. Please link back to [${game.name} on Deckodex](${game.url}) when displaying this data.
`;
}

function buildRootReadme(games, summaries) {
  const rows = summaries.map(
    (s) =>
      `| [${s.name}](${s.url}) | \`${s.id}\` | ${s.cards.toLocaleString("en-US")} | ${s.sets || "—"} | ${s.metaLabel} | [\`data/${s.id}/\`](./data/${s.id}/) |`,
  );
  const exampleGame = summaries.find((s) => s.id === "cyberpunk")?.id ?? summaries[0]?.id ?? "gundam";

  return `# Deckodex Open TCG Data & SDK

[![npm](https://img.shields.io/npm/v/%40deckodex%2Ftcg-data?label=npm&color=cb3837)](https://www.npmjs.com/package/@deckodex/tcg-data)
[![JSR](https://jsr.io/badges/@deckodex/tcg-data)](https://jsr.io/@deckodex/tcg-data)
[![PyPI](https://img.shields.io/pypi/v/deckodex?label=PyPI&color=3775a9)](https://pypi.org/project/deckodex/)
[![Hugging Face](https://img.shields.io/badge/Hugging%20Face-Deckodex%2Ftcg--cards-ffd21e?logo=huggingface&logoColor=000)](https://huggingface.co/datasets/Deckodex/tcg-cards)
[![Kaggle](https://img.shields.io/badge/Kaggle-tcg--card--database-20beff?logo=kaggle&logoColor=fff)](https://www.kaggle.com/datasets/marko507/tcg-card-database)
[![Postman](https://img.shields.io/badge/Postman-Deckodex%20API-ff6c37?logo=postman&logoColor=fff)](https://www.postman.com/deckodex/deckodex)
[![API](https://img.shields.io/badge/API-deckodex.com%2Fdevelopers-f59e0b)](${BASE_URL}/developers)

Weekly JSON, CSV and JSONL card snapshots plus TypeScript and Python clients for the games on [Deckodex](${BASE_URL}).

### Packages & Mirrors

| Channel | Link | Install / Usage |
|---|---|---|
| **REST API** | [deckodex.com/developers](${BASE_URL}/developers) | \`GET ${BASE_URL}/api/v1/games\` (no key, \`CORS: *\`, hourly cache) |
| **Postman** | [postman.com/deckodex/deckodex](https://www.postman.com/deckodex/deckodex) | Public collection imported from \`/api/v1/openapi.json\` |
| **npm** | [@deckodex/tcg-data](https://www.npmjs.com/package/@deckodex/tcg-data) | \`npm install @deckodex/tcg-data\` |
| **JSR** | [@deckodex/tcg-data](https://jsr.io/@deckodex/tcg-data) | \`npx jsr add @deckodex/tcg-data\` |
| **PyPI** | [deckodex](https://pypi.org/project/deckodex/) | \`pip install deckodex\` |
| **Hugging Face** | [Deckodex/tcg-cards](https://huggingface.co/datasets/Deckodex/tcg-cards) | \`load_dataset("Deckodex/tcg-cards", "${exampleGame}", split="cards")\` |
| **Kaggle** | [marko507/tcg-card-database](https://www.kaggle.com/datasets/marko507/tcg-card-database) | \`kaggle datasets download -d marko507/tcg-card-database\` |
| **jsDelivr CDN** | [cdn.jsdelivr.net](https://cdn.jsdelivr.net/npm/@deckodex/tcg-data/data/games.json) | Direct JSON from browser or edge workers |

## Supported Games (${games.length})

Every game added to Deckodex appears here automatically on the next weekly sync.

| Game | ID | Cards | Sets | Latest Meta | Data |
|---|---|---:|---:|---|---|
${rows.join("\n")}

## Quick Start

### TypeScript / JavaScript (npm or JSR)

\`\`\`bash
npm install @deckodex/tcg-data
# or: npx jsr add @deckodex/tcg-data
\`\`\`

\`\`\`ts
import { fetchGames, fetchCards, fetchMeta } from "@deckodex/tcg-data";

const { games } = await fetchGames();
const { cards } = await fetchCards("${exampleGame}");
const meta = await fetchMeta("${exampleGame}");
\`\`\`

Or import bundled offline snapshots directly (also available on jsDelivr & unpkg):

\`\`\`ts
import snapshot from "@deckodex/tcg-data/${exampleGame}/cards.json" with { type: "json" };
\`\`\`

### Python (PyPI)

\`\`\`bash
pip install deckodex
\`\`\`

\`\`\`python
from deckodex import fetch_games, fetch_cards, fetch_meta

games = fetch_games()
cards = fetch_cards("${exampleGame}")
meta = fetch_meta("${exampleGame}")
\`\`\`

### HTTP / CDN

\`\`\`bash
# HTTP API (cached hourly)
curl -s ${BASE_URL}/api/v1/games
curl -s "${BASE_URL}/api/v1/${exampleGame}/cards"

# Static JSON via jsDelivr
curl -s https://cdn.jsdelivr.net/npm/@deckodex/tcg-data/data/${exampleGame}/cards.json
\`\`\`

## Attribution & License

- Schema, SDKs and sync tooling are **MIT-licensed** (see [LICENSE](./LICENSE)).
- Every card, set and archetype entry carries its canonical \`url\` on [Deckodex](${BASE_URL}). Please link back to Deckodex when using this data in a Discord bot, deck builder, simulator, or article.
- Unofficial fan-maintained datasets. Card names, game text and card artwork belong to their respective publishers.
`;
}

function buildHuggingFaceCard(summaries) {
  const configs = summaries
    .map(
      (s) => `  - config_name: ${s.id}
    data_files:
      - split: cards
        path: data/${s.id}/cards.jsonl`,
    )
    .join("\n");

  const tableRows = summaries
    .map((s) => `| [${s.name}](${s.url}) | \`${s.id}\` | ${s.cards.toLocaleString("en-US")} | \`data/${s.id}/cards.jsonl\` |`)
    .join("\n");

  return `---
license: mit
task_categories:
  - tabular-classification
  - text-retrieval
  - question-answering
language:
  - en
tags:
  - tcg
  - trading-card-game
  - card-games
  - cyberpunk-tcg
  - gundam-card-game
  - naruto-card-game
  - deckodex
pretty_name: Deckodex Open TCG Card Database
configs:
${configs}
---

# Deckodex Open TCG Card Database

Card catalogs for ${summaries.map((s) => s.name).join(", ")}, updated weekly from [Deckodex](${BASE_URL}) ([API docs](${BASE_URL}/developers)).

## Splits (${summaries.length} games)

| Game | Config | Cards | Path |
|---|---|---:|---|
${tableRows}

## Load with \`datasets\`

\`\`\`python
from datasets import load_dataset

cyberpunk = load_dataset("Deckodex/tcg-cards", "cyberpunk", split="cards")
gundam = load_dataset("Deckodex/tcg-cards", "gundam", split="cards")
\`\`\`

## Attribution & Notice

Maintained by [Deckodex](${BASE_URL}) ([GitHub](https://github.com/deckodex/tcg-data) · [API docs](${BASE_URL}/developers)). Unofficial fan-maintained datasets; card names, game text and artwork remain the property of their respective publishers.
`;
}

function updatePackageExports(summaries) {
  const pkgPath = join(ROOT, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const exportsMap = {
    ".": {
      types: "./dist/index.d.ts",
      import: "./dist/index.js",
    },
    "./types": {
      types: "./dist/types.d.ts",
      import: "./dist/types.js",
    },
    "./games.json": "./data/games.json",
    "./data/*": "./data/*",
  };
  for (const s of summaries) {
    exportsMap[`./${s.id}/cards.json`] = `./data/${s.id}/cards.json`;
    if (s.hasSets) exportsMap[`./${s.id}/sets.json`] = `./data/${s.id}/sets.json`;
    if (s.hasMeta) exportsMap[`./${s.id}/meta.json`] = `./data/${s.id}/meta.json`;
  }
  pkg.exports = exportsMap;
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");
}

async function main() {
  mkdirSync(DATA_DIR, { recursive: true });
  mkdirSync(join(ROOT, "huggingface"), { recursive: true });

  console.log(`[sync] fetching ${BASE_URL}/api/v1/games`);
  const gamesResp = await getJson(`${BASE_URL}/api/v1/games`);
  if (!Array.isArray(gamesResp.games) || gamesResp.games.length === 0) {
    throw new Error("Expected non-empty games array from /api/v1/games");
  }
  writeJson(join(DATA_DIR, "games.json"), gamesResp);

  const summaries = [];

  for (const game of gamesResp.games) {
    const gameDir = join(DATA_DIR, game.id);
    mkdirSync(gameDir, { recursive: true });

    const cardsUrl = game.endpoints.cards || `${BASE_URL}/api/v1/${game.id}/cards`;
    const cardsResp = await getJson(cardsUrl);
    writeJson(join(gameDir, "cards.json"), cardsResp);
    writeFileSync(join(gameDir, "cards.csv"), cardsToCsv(cardsResp.cards), "utf8");
    writeFileSync(join(gameDir, "cards.jsonl"), cardsToJsonl(game.id, cardsResp.cards), "utf8");

    let setCount = 0;
    let hasSets = false;
    if (game.endpoints.sets) {
      const setsResp = await getJson(game.endpoints.sets);
      writeJson(join(gameDir, "sets.json"), setsResp);
      setCount = setsResp.count ?? setsResp.sets?.length ?? 0;
      hasSets = true;
    }

    let metaLabel = "—";
    let hasMeta = false;
    if (game.endpoints.meta) {
      try {
        const metaResp = await getJson(game.endpoints.meta);
        writeJson(join(gameDir, "meta.json"), metaResp);
        metaLabel = `${metaResp.format} (${metaResp.deckTotal} decks)`;
        hasMeta = true;
      } catch (err) {
        console.warn(`[sync] skipping meta for ${game.id}: ${err.message}`);
      }
    }

    const summary = {
      id: game.id,
      name: game.name,
      url: game.url,
      cards: cardsResp.count ?? cardsResp.cards.length,
      sets: setCount,
      hasSets,
      hasMeta,
      metaLabel,
    };
    summaries.push(summary);
    writeFileSync(join(gameDir, "README.md"), buildGameReadme(game, summary), "utf8");
    console.log(`[sync] ${game.id}: ${summary.cards} cards, ${summary.sets} sets, meta=${summary.metaLabel}`);
  }

  writeFileSync(join(ROOT, "README.md"), buildRootReadme(gamesResp.games, summaries), "utf8");
  writeFileSync(join(ROOT, "huggingface", "README.md"), buildHuggingFaceCard(summaries), "utf8");
  updatePackageExports(summaries);
  console.log(`[sync] done (${summaries.length} games)`);
}

main().catch((err) => {
  console.error("[sync] fatal:", err);
  process.exit(1);
});
