# SME Recreation

An independent, browser-based recreation of a game-library launcher inspired by the functionality documented during the SME source investigation.

## Project goals

- Build a searchable, filterable browser-game library.
- Launch games from local ports or approved external hosts.
- Keep game metadata separate from the launcher.
- Add settings, themes, and responsive layouts.
- Track upstream sources, licenses, and attribution for every imported port.

This is a clean-room starter scaffold, not a copy of SME's complete source code. Third-party games, assets, and code must only be added when their licenses or permissions allow it.

## Run locally

Open `index.html` through a local development server. For example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Add a game

Add an entry to `data/games.json`. Keep the game's files under `games/<slug>/` when local hosting is permitted. Record its original source and license before importing files.

Example:

```json
{
  "id": "example-game",
  "title": "Example Game",
  "description": "A short description.",
  "category": "Arcade",
  "thumbnail": "assets/covers/example-game.webp",
  "launchUrl": "games/example-game/index.html",
  "sourceUrl": "https://example.com/original-project",
  "license": "UNVERIFIED",
  "hosting": "local"
}
```

Do not treat `UNVERIFIED` as permission to redistribute. The launcher will label entries whose licensing still needs review.

## Current status

The initial launcher, catalog loader, settings panel, styles, and documentation are starter implementations. The original complete SME catalog and backend have not yet been recovered.


## Catalog compatibility

The launcher accepts both the project's normalized format and SME-style records.

Normalized entries use `title`, `thumbnail`, and `launchUrl`. SME-style entries can use `name`, `image`, `src`, and `type`; the loader maps those fields into the launcher's internal format and resolves relative assets against the inferred SME CDN base.

This compatibility layer does not automatically download or mirror the original catalog. Add only a curated set of games after checking that each title is appropriate for the intended audience and that its code, assets, and hosting method are permitted. An unverified license is not permission to redistribute.

External game pages remain inside the launcher's sandboxed iframe. The launcher intentionally does not implement proxy bypasses or unrestricted URL schemes.
