# TrueRandom API Documentation

This folder documents the HTTP endpoints exposed by the app under `/api`.

Endpoints

- `GET /api/random` — high-quality integer random values
  - Query params:
    - `min` (number) — minimum integer (inclusive). Default `0`.
    - `max` (number) — maximum integer (inclusive). Default `2**31-1`.
    - `length` (number) — how many values to return (array if >1). Default `1`.
    - `source` (`device`|`weather`) — entropy source. `device` uses system entropy; `weather` uses Open-Meteo current weather as an entropy seed.
    - `lat`, `lon` (numbers) — optional coordinates for `weather` source.
    - `bias` (number between -0.99 and 0.99) — mild skew toward low or high values.
  - Response: JSON `{ random, entropyEstimate, hash, timestamp, source, seed? }`

- `GET /api/random-alpha` — random alphabetic string
  - Query params:
    - `length` (number) — string length. Default `8`.
    - `case` (`upper`|`lower`) — letter case. Default `upper`.
    - `source`, `lat`, `lon`, `bias` — same as `/api/random`.
  - Response: `{ random: "ABC...", hash, source }

- `GET /api/random-alphanum` — random alphanumeric (optional symbols)
  - Query params:
    - `length` (number) — string length. Default `8`.
    - `symbols` (boolean) — include punctuation symbols. Default `false`.
    - `source`, `lat`, `lon`, `bias` — same as `/api/random`.
  - Response: `{ random: "A1b#...", hash, source }

Examples

- Fetch 5 integers biased high using London weather seed:
  - `/api/random?length=5&source=weather&lat=51.5072&lon=-0.1276&bias=0.5`

- Get a 12-character mixed string with symbols:
  - `/api/random-alphanum?length=12&symbols=true`

Notes

- The `weather` source uses Open-Meteo (no API key) to obtain a current-weather snapshot and derives entropy from it; coordinates can be provided for better locality.
- `bias` applies a simple power transform to the underlying uniform value — it's not cryptographic biasing but is useful for testing distributions.
