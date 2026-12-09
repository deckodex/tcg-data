# Deckodex Open TCG Data — One-Time Setup Checklist (~5 min)

Everything in this repo is pre-synced, tested, and wired for automated weekly updates. Follow these steps once to take it live across GitHub, npm, JSR, PyPI, Hugging Face, and (optionally) Kaggle.

## 1. GitHub Organization & Repo (`github.com/deckodex/tcg-data`)

1. Create the free **GitHub Organization** `deckodex` at [github.com/organizations/plan](https://github.com/organizations/plan) (`github.com/deckodex` is available).
   - Set Website to `https://deckodex.com`, verify the `deckodex.com` domain in Org Settings → Verified & approved domains, and upload the Deckodex logo.
2. Create the public repo and push this local checkout:
   ```bash
   gh repo create deckodex/tcg-data --public --description "Open JSON/CSV TCG datasets + TypeScript & Python clients for Cyberpunk TCG, Gundam Card Game, Naruto Card Game (powered by deckodex.com)" --homepage "https://deckodex.com/developers"
   cd /home/marko/Projects/Gundam/tcg-data
   git remote add origin https://github.com/deckodex/tcg-data.git
   git push -u origin main
   ```
3. Add GitHub repo topics (`Settings` or right sidebar):
   `tcg`, `trading-card-game`, `cyberpunk-tcg`, `gundam-card-game`, `naruto-card-game`, `tcg-api`, `tcg-dataset`, `deckodex`

## 2. npm (`@deckodex/tcg-data`) + auto-mirroring on unpkg & jsDelivr

1. Create free org `@deckodex` on [npmjs.com/org/create](https://www.npmjs.com/org/create).
2. Generate an Automation / Granular Access Token with Read+Write access to `@deckodex/tcg-data`.
3. Add it as repo secret `NPM_TOKEN` in `github.com/deckodex/tcg-data` → Settings → Secrets → Actions.
4. Once published, files are automatically served on:
   - `https://www.npmjs.com/package/@deckodex/tcg-data`
   - `https://cdn.jsdelivr.net/npm/@deckodex/tcg-data/data/cyberpunk/cards.json`
   - `https://unpkg.com/@deckodex/tcg-data/data/cyberpunk/cards.json`

## 3. JSR (`jsr.io/@deckodex/tcg-data`)

1. Sign in with GitHub at [jsr.io](https://jsr.io) and create scope `@deckodex` + package `tcg-data`.
2. Link it to GitHub repo `deckodex/tcg-data` under Package Settings → GitHub Repository (OIDC — no token required!).

## 4. PyPI (`pip install deckodex`)

1. On [pypi.org/manage/account/publishing/](https://pypi.org/manage/account/publishing/), add a **Pending Trusted Publisher**:
   - PyPI Project Name: `deckodex`
   - Owner: `deckodex`
   - Repository: `tcg-data`
   - Workflow name: `publish-packages.yml`
   - Environment name: `pypi`
2. In GitHub repo Settings → Environments, create environment `pypi`.
3. Tag `v0.1.0` and push (`git tag v0.1.0 && git push --tags`) — GitHub Actions publishes npm, JSR, and PyPI automatically with zero PyPI passwords/tokens.

## 5. Hugging Face Datasets (`huggingface.co/datasets/deckodex/tcg-cards`)

1. Create free org `deckodex` at [huggingface.co/organizations/new](https://huggingface.co/organizations/new).
2. Create a Write access token at [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens).
3. Add it as repo secret `HF_TOKEN` in `github.com/deckodex/tcg-data` → Settings → Secrets → Actions.
4. Run the `Sync TCG data` workflow once (or `HF_TOKEN=... python3 scripts/sync-hf.py`) to publish the initial splits (`gundam`, `cyberpunk`, `naruto`).

## 6. Kaggle Datasets *(optional)*

1. Create API token on Kaggle (`Settings → API → Create New Token`).
2. Add `KAGGLE_USERNAME` and `KAGGLE_KEY` to repo secrets, and run `kaggle datasets create -p /tmp/kaggle-bundle` once (subsequent weekly updates run automatically in `.github/workflows/sync.yml`).

## 7. Connect Back to `deckodex.com`

Once `https://github.com/deckodex` (and optionally `https://x.com/deckodex`) is live, add both URLs to the `Organization` JSON-LD `sameAs` array on `deckodex.com` and link `https://github.com/deckodex/tcg-data` from `/developers`.
