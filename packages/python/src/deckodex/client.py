from __future__ import annotations

import json
from typing import Any, Callable, Optional
from urllib.error import HTTPError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from .types import (
    PublicCardsResponse,
    PublicGamesResponse,
    PublicMetaResponse,
    PublicSetsResponse,
)

DEFAULT_BASE_URL = "https://deckodex.com"
DEFAULT_USER_AGENT = "deckodex-python/0.1.0 (+https://deckodex.com/developers)"


class DeckodexApiError(RuntimeError):
    """Raised when the Deckodex Public API returns a non-2xx HTTP response."""

    def __init__(self, status: int, url: str, message: Optional[str] = None) -> None:
        self.status = status
        self.url = url
        super().__init__(message or f"Deckodex API request failed ({status}): {url}")


Transport = Callable[[str, float], tuple[int, bytes]]


def _default_transport(url: str, timeout: float) -> tuple[int, bytes]:
    req = Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": DEFAULT_USER_AGENT,
        },
    )
    try:
        with urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read()
    except HTTPError as exc:
        return exc.code, exc.read()


def _normalize_base(base_url: str) -> str:
    return base_url.rstrip("/")


def _request_json(
    url: str,
    *,
    timeout: float = 15.0,
    transport: Optional[Transport] = None,
) -> Any:
    fn = transport or _default_transport
    status, body = fn(url, timeout)
    if status < 200 or status >= 300:
        detail: Optional[str] = None
        try:
            parsed = json.loads(body.decode("utf-8"))
            if isinstance(parsed, dict) and isinstance(parsed.get("error"), str):
                detail = parsed["error"]
        except Exception:
            pass
        raise DeckodexApiError(status, url, detail)
    return json.loads(body.decode("utf-8"))


def fetch_games(
    *,
    base_url: str = DEFAULT_BASE_URL,
    timeout: float = 15.0,
    transport: Optional[Transport] = None,
) -> PublicGamesResponse:
    """List every live TCG on Deckodex along with its active v1 endpoints."""
    url = f"{_normalize_base(base_url)}/api/v1/games"
    return _request_json(url, timeout=timeout, transport=transport)


def fetch_cards(
    game: str,
    *,
    set: Optional[str] = None,
    card_type: Optional[str] = None,
    q: Optional[str] = None,
    base_url: str = DEFAULT_BASE_URL,
    timeout: float = 15.0,
    transport: Optional[Transport] = None,
) -> PublicCardsResponse:
    """Fetch cards for a supported game (e.g. 'cyberpunk', 'gundam', 'naruto')."""
    params = {}
    if set:
        params["set"] = set
    if card_type:
        params["type"] = card_type
    if q:
        params["q"] = q
    qs = f"?{urlencode(params)}" if params else ""
    url = f"{_normalize_base(base_url)}/api/v1/{quote(game, safe='')}/cards{qs}"
    return _request_json(url, timeout=timeout, transport=transport)


def fetch_sets(
    game: str,
    *,
    base_url: str = DEFAULT_BASE_URL,
    timeout: float = 15.0,
    transport: Optional[Transport] = None,
) -> PublicSetsResponse:
    """Fetch booster sets, starter decks and expansions for a game."""
    url = f"{_normalize_base(base_url)}/api/v1/{quote(game, safe='')}/sets"
    return _request_json(url, timeout=timeout, transport=transport)


def fetch_meta(
    game: str,
    *,
    format: Optional[str] = None,
    base_url: str = DEFAULT_BASE_URL,
    timeout: float = 15.0,
    transport: Optional[Transport] = None,
) -> PublicMetaResponse:
    """Fetch the latest tournament tier-list snapshot for a game."""
    qs = f"?{urlencode({'format': format})}" if format else ""
    url = f"{_normalize_base(base_url)}/api/v1/{quote(game, safe='')}/meta{qs}"
    return _request_json(url, timeout=timeout, transport=transport)


class DeckodexClient:
    """Reusable client for the Deckodex Public TCG API."""

    def __init__(
        self,
        *,
        base_url: str = DEFAULT_BASE_URL,
        timeout: float = 15.0,
        transport: Optional[Transport] = None,
    ) -> None:
        self.base_url = _normalize_base(base_url)
        self.timeout = timeout
        self._transport = transport

    def games(self) -> PublicGamesResponse:
        return fetch_games(base_url=self.base_url, timeout=self.timeout, transport=self._transport)

    def cards(
        self,
        game: str,
        *,
        set: Optional[str] = None,
        card_type: Optional[str] = None,
        q: Optional[str] = None,
    ) -> PublicCardsResponse:
        return fetch_cards(
            game,
            set=set,
            card_type=card_type,
            q=q,
            base_url=self.base_url,
            timeout=self.timeout,
            transport=self._transport,
        )

    def sets(self, game: str) -> PublicSetsResponse:
        return fetch_sets(game, base_url=self.base_url, timeout=self.timeout, transport=self._transport)

    def meta(self, game: str, *, format: Optional[str] = None) -> PublicMetaResponse:
        return fetch_meta(
            game,
            format=format,
            base_url=self.base_url,
            timeout=self.timeout,
            transport=self._transport,
        )
