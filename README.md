# amaro67.github.io

Static site for Amar Omerović. No dependencies.

- `site/content.mjs`: all text, services, work and contact details
- `site/style.css`, `site/app.js`: design and interaction
- `site/portrait.json`: the 96 × 96 pixel portrait
- `site/match.js`: matches a described need to a service, tested in `test/`
- `site/order.js`: reads the order email in the live example, tested with `test/orders.json`
- `site/cv.css`: design of the CV, which is also built from `content.mjs`
- `build.mjs`: writes the page, `llms.txt`, `profile.json` and the sitemap to `dist/cv-portfolio/browser`

`npm run cv:pdf` refreshes the CV file in `site/assets` while the site is being served; run it after changing the CV.

`npm start` builds and serves the site at http://localhost:4400. A push to `main` publishes it.
