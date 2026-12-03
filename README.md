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
