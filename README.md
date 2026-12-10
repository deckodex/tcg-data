# Deckodex Open TCG Data & SDK

[![npm](https://img.shields.io/npm/v/%40deckodex%2Ftcg-data?label=npm&color=cb3837)](https://www.npmjs.com/package/@deckodex/tcg-data)
[![JSR](https://jsr.io/badges/@deckodex/tcg-data)](https://jsr.io/@deckodex/tcg-data)
[![PyPI](https://img.shields.io/pypi/v/deckodex?label=PyPI&color=3775a9)](https://pypi.org/project/deckodex/)
[![Hugging Face](https://img.shields.io/badge/Hugging%20Face-Deckodex%2Ftcg--cards-ffd21e?logo=huggingface&logoColor=000)](https://huggingface.co/datasets/Deckodex/tcg-cards)
[![Kaggle](https://img.shields.io/badge/Kaggle-tcg--card--database-20beff?logo=kaggle&logoColor=fff)](https://www.kaggle.com/datasets/marko507/tcg-card-database)
[![Postman](https://img.shields.io/badge/Postman-Deckodex%20API-ff6c37?logo=postman&logoColor=fff)](https://www.postman.com/deckodex/deckodex)
[![API](https://img.shields.io/badge/API-deckodex.com%2Fdevelopers-f59e0b)](https://deckodex.com/developers)

Weekly JSON, CSV and JSONL card snapshots plus TypeScript and Python clients for the games on [Deckodex](https://deckodex.com).

### Packages & Mirrors

| Channel | Link | Install / Usage |
|---|---|---|
| **REST API** | [deckodex.com/developers](https://deckodex.com/developers) | `GET https://deckodex.com/api/v1/games` (no key, `CORS: *`, hourly cache) |
| **Postman** | [postman.com/deckodex/deckodex](https://www.postman.com/deckodex/deckodex) | Public collection imported from `/api/v1/openapi.json` |
| **npm** | [@deckodex/tcg-data](https://www.npmjs.com/package/@deckodex/tcg-data) | `npm install @deckodex/tcg-data` |
| **JSR** | [@deckodex/tcg-data](https://jsr.io/@deckodex/tcg-data) | `npx jsr add @deckodex/tcg-data` |
| **PyPI** | [deckodex](https://pypi.org/project/deckodex/) | `pip install deckodex` |
| **Hugging Face** | [Deckodex/tcg-cards](https://huggingface.co/datasets/Deckodex/tcg-cards) | `load_dataset("Deckodex/tcg-cards", "cyberpunk", split="cards")` |
| **Kaggle** | [marko507/tcg-card-database](https://www.kaggle.com/datasets/marko507/tcg-card-database) | `kaggle datasets download -d marko507/tcg-card-database` |
| **jsDelivr CDN** | [cdn.jsdelivr.net](https://cdn.jsdelivr.net/npm/@deckodex/tcg-data/data/games.json) | Direct JSON from browser or edge workers |

## Supported Games (3)

Every game added to Deckodex appears here automatically on the next weekly sync.

| Game | ID | Cards | Sets | Latest Meta | Data |
|---|---|---:|---:|---|---|
| [Gundam Card Game](https://deckodex.com/gundam) | `gundam` | 1,348 | 22 | GD06 (70 decks) | [`data/gundam/`](./data/gundam/) |
| [Cyberpunk TCG](https://deckodex.com/cyberpunk) | `cyberpunk` | 153 | 3 | MS01 (144 decks) | [`data/cyberpunk/`](./data/cyberpunk/) |
| [Naruto Card Game](https://deckodex.com/naruto) | `naruto` | 25 | — | — | [`data/naruto/`](./data/naruto/) |

## Quick Start

### TypeScript / JavaScript (npm or JSR)

```bash
npm install @deckodex/tcg-data
# or: npx jsr add @deckodex/tcg-data
```

```ts
import { fetchGames, fetchCards, fetchMeta } from "@deckodex/tcg-data";

const { games } = await fetchGames();
const { cards } = await fetchCards("cyberpunk");
const meta = await fetchMeta("cyberpunk");
```

Or import bundled offline snapshots directly (also available on jsDelivr & unpkg):

```ts
import snapshot from "@deckodex/tcg-data/cyberpunk/cards.json" with { type: "json" };
```

### Python (PyPI)

```bash
pip install deckodex
```

```python
from deckodex import fetch_games, fetch_cards, fetch_meta

games = fetch_games()
cards = fetch_cards("cyberpunk")
meta = fetch_meta("cyberpunk")
```

### HTTP / CDN

```bash
# HTTP API (cached hourly)
curl -s https://deckodex.com/api/v1/games
curl -s "https://deckodex.com/api/v1/cyberpunk/cards"

# Static JSON via jsDelivr
curl -s https://cdn.jsdelivr.net/npm/@deckodex/tcg-data/data/cyberpunk/cards.json
```

## Attribution & License

- Schema, SDKs and sync tooling are **MIT-licensed** (see [LICENSE](./LICENSE)).
- Every card, set and archetype entry carries its canonical `url` on [Deckodex](https://deckodex.com). Please link back to Deckodex when using this data in a Discord bot, deck builder, simulator, or article.
- Unofficial fan-maintained datasets. Card names, game text and card artwork belong to their respective publishers.
