# Step 3 — UI redesign

## Scope

- Hero has one primary action (`Explore Projects`), one secondary action
  (`Contact me`), and the CV as a quiet text link. No public navbar CV link was
  added; `/cv` remains reachable directly.
- Availability is shown once, in the hero, and removed from the contact section
  and footer.
- One proof line was added from `data/content.json` only: the Birana facts about
  bilingual invoicing, both calendars, automatic tax calculation, and browser-only
  operation. No new metrics, testimonials, dates, or links were invented.
- The hero stacks below `768px`; the navigation switches to its hamburger below
  `1000px`. At `674px` both are in their compact state.
- The background fact strip now leads with the current role.
- Project cards use one badge set: `Live`, `Source`, `Case study`. Skill groups
  keep their existing evidence links to case studies and the current role.

## Verification

Local production build (`next build` + `next start`) with headless Chrome at
`375`, `674`, `768`, `1024`, and `1440` px, in light and dark themes, in English
and Amharic: 20 combinations.

- Horizontal scroll: none in any combination.
- Hero layout: stacked at `375`/`674`/`768`, two-column at `1024`/`1440`.
- Touch targets: no visible interactive element below `44 × 44` px (layout
  dimensions measured with `offsetWidth`/`offsetHeight`; hidden honeypot fields
  excluded).
- Contrast: no sampled text element below WCAG AA (`4.5:1`, or `3:1` for large
  text) after compositing ancestor background alpha.
- Locale keys: `175` code strings and `220` content strings have exact English
  and Amharic entries; both locale files remain sorted with `localeCompare`.
- `/cv` HTML keeps `X-Frame-Options: DENY` and `frame-ancestors 'none'`; the PDF
  keeps `X-Frame-Options: SAMEORIGIN` and `frame-ancestors 'self'`. The `/cv`
  initial HTML still contains no editor/publish content payload.
- Routes `/`, `/cv`, `/projects/birana-1`, and a missing route smoke-tested as
  expected.

## Non-public TODO

- The new Amharic proof line and the `Source` badge label are best-effort
  translations and need review by a native Amharic speaker before wider use.
