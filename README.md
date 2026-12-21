# Daily Slop

[Browse the game library](https://colemundus.github.io/daily-slop/)

A searchable directory of daily games and playable archives. Search by title, publisher or clue, or press `/` to jump to search. Use the heart to save favorites and **Surprise me** to pick a random game from the current results.

**Free archives** filters for playable older puzzles. Some archives are independent, cover only part of the game's history or show ads. **Free alternative** links lead to a different collection of puzzles with similar rules. Some original games require subscriptions.

Favorites, recently opened games and the layout preference stay in the current browser. The directory has no backend or analytics. The games open on external sites.

## Development

Serve the static site with `python3 -m http.server 8080 --directory docs`, then visit [localhost](http://localhost:8080/). GitHub Pages serves the same `docs/` directory on `main`.

Each row in [games.js](docs/games.js) holds the title, category, game URL, short description, archive or alternative URL, access note and extra search terms. URLs omit the HTTPS prefix. Use empty strings for missing fields. The access note `Independent alternative` marks links that should be excluded from archive results. Optionally add a matching title in [art.js](docs/assets/art.js) with a background color and SVG illustration.

DM Sans, Fraunces and Lucide icons are bundled locally. See [third-party licenses](docs/assets/licenses.txt). Game names belong to their respective owners. This project is independent of the linked publishers.
