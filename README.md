# Deckodex Open TCG Data & SDK

Open, automatically updated JSON, CSV, and JSONL datasets plus zero-bloat TypeScript (npm / JSR) and Python (PyPI) clients for every trading card game on **[Deckodex](https://deckodex.com)**.

- **API Documentation:** [https://deckodex.com/developers](https://deckodex.com/developers)
- **Live Discovery Endpoint:** `https://deckodex.com/api/v1/games` (no key, `CORS: *`, cached hourly)
- **npm:** `@deckodex/tcg-data` · **JSR:** `@deckodex/tcg-data` · **PyPI:** `deckodex` · **Hugging Face:** `Deckodex/tcg-cards`

## Supported Games (3)

Every game added to Deckodex appears here automatically on the next weekly sync.

| Game | ID | Cards | Sets | Latest Meta | Data |
|---|---|---:|---:|---|---|
| [Gundam Card Game](https://deckodex.com/gundam) | `gundam` | 1,334 | 22 | GD06 (62 decks) | [`data/gundam/`](./data/gundam/) |
| [Cyberpunk TCG](https://deckodex.com/cyberpunk) | `cyberpunk` | 153 | 3 | MS01 (119 decks) | [`data/cyberpunk/`](./data/cyberpunk/) |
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

### Direct HTTP / CDN (no install)

```bash
# Live hourly-cached API
curl -s https://deckodex.com/api/v1/games
curl -s "https://deckodex.com/api/v1/cyberpunk/cards"

# Static JSON via jsDelivr CDN
curl -s https://cdn.jsdelivr.net/npm/@deckodex/tcg-data/data/cyberpunk/cards.json
```

## Attribution & License

- Schema, SDKs and sync tooling are **MIT-licensed** (see [LICENSE](./LICENSE)).
- Every card, set and archetype entry carries its canonical `url` on [Deckodex](https://deckodex.com). Please link back to Deckodex when using this data in a Discord bot, deck builder, simulator, or article.
- Unofficial fan-maintained datasets. Card names, game text and card artwork belong to their respective publishers.
