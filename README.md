# Bluebook Citation Generator

A free, open-source citation generator for **The Bluebook: A Uniform System of Citation** (Bluepages). Generate properly formatted Bluebook citations directly in your browser — no accounts, no subscriptions, no data collection.

**[Use the tool](https://yourusername.github.io/BLUEBOOK/)** (update with your GitHub Pages URL)

## Features

- **11 source types** covering cases, constitutions, statutes, regulations, legislative materials, books, journal articles, newspaper articles, internet sources, and court documents
- **Accurate Bluebook formatting** — italicized case names and titles, section symbols, proper comma placement, court/year parentheticals
- **Save & export** — build a citation list in your browser and export to a `.txt` file
- **Copy to clipboard** — one-click copy for any generated citation
- **Fully client-side** — all data stays in your browser via localStorage; nothing is sent to a server
- **Responsive design** — works on desktop, tablet, and mobile
- **Accessible** — keyboard navigable, ARIA labels, screen reader friendly

## Supported Source Types

| Category | Sources |
|---|---|
| Cases | Case (B10) |
| Constitutions & Statutes | Constitution (B11), Statute (B12), Federal Regulation (B14), Federal Register (B14) |
| Legislative Materials | Bill/Resolution (B13), Committee Report (B13), Hearing (B13) |
| Secondary Sources | Book (B15), Journal Article (B16), Newspaper Article (B16) |
| Other | Internet Source (B18), Court Document (B17) |

## Example Citations

```
Marbury v. Madison, 5 U.S. 137, 177-79 (1803).
U.S. Const. amend. XIV, § 1.
42 U.S.C. § 1983 (2012).
H.R. Rep. No. 104-879, at 4 (1997).
Laurence H. Tribe, American Constitutional Law § 15-4, at 1314 (2d ed. 1988).
```

## Tech Stack

- Vanilla HTML, CSS, and JavaScript — no build step, no frameworks
- [Flatpickr](https://flatpickr.js.org/) for date inputs
- [Particles.js](https://vincentgarreau.com/particles.js/) for background animation
- [Inter](https://rsms.me/inter/) font via Google Fonts

## Local Development

Clone the repo and open `index.html` in any browser:

```bash
git clone https://github.com/yourusername/BLUEBOOK.git
cd BLUEBOOK
open index.html
```

No dependencies to install. No build process.

## Deployment

This project is designed for [GitHub Pages](https://pages.github.com/). Push to `main` and enable Pages in your repository settings — it serves `index.html` directly.

## Disclaimer

This tool is not affiliated with or endorsed by the Harvard Law Review Association. Users are responsible for verifying all generated citations against *The Bluebook: A Uniform System of Citation*. This tool does not constitute legal advice.

## License

MIT
