# Headline atlas

A world map with the newest news headlines per country. Tap a country to read its stories.

A scheduled GitHub job (`.github/workflows/update-news.yml`) collects headlines from the
[GDELT Project](https://www.gdeltproject.org/) twice an hour with `scripts/fetch-news.mjs`,
and publishes them with the map page in `site/` on GitHub Pages.
