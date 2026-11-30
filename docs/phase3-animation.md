# Step 2 — animation cleanup and five-run Lighthouse medians

> Historical audit. The decorative motion described below was restored
> afterward at the user's request. The figures remain the Step 2 measurement
> record, not a claim about the current UI.

## Scope

This step removes decorative motion that was continuously repainting or
compositing while the page was idle. It does not change content, translations,
navigation, the editor, the publish flow, security headers, or the `/cv` access
path. No runtime dependency, analytics, or tracker was added.

## Changes

- The hero blueprint, dot field, schematic traces, floating technology chips,
  typed-character effect, and blinking caret were removed. The heading is now a
  single static `<h1>`; the remaining hero entrances are finite transform/opacity
  animations.
- The backdrop is now a static colour wash plus its existing noise texture. The
  drifting orbs, ribbons, halo, beam, sweep, motes, streak, and moving grid were
  removed along with their keyframes and mobile overrides.
- Liquid-glass background-position loops were removed from the glass surfaces,
  navbar, and editor panel. Their gradients and reduced-transparency fallbacks
  remain.
- The technology constellation no longer animates its dashed links or orbit
  ring. The component is still deferred until it approaches the viewport.
- Remaining animations are limited to transform/opacity entrances and loading
  spinners. Elements marked `data-animate` pause while off-screen; the observer
  also picks up dialogs and filtered grids created after first paint. The
  document-hidden pause and `prefers-reduced-motion` rules remain in force.

## Method

- Local production build served with `next start` on `http://localhost:3000`.
- Lighthouse CLI 13.6.0, mobile form factor, simulated throttling, desktop
  Chrome mobile emulation at 412 × 823 with 4× CPU slowdown.
- One discarded warm-up run per route, followed by five measured runs per route.
- Lighthouse's full-page screenshot collector was disabled because it
  intermittently timed out in `Runtime.evaluate`; all four reported categories
  were still collected. Any report with a `runtimeError` was discarded and
  retried.
- Medians are taken from the five measured samples only. Reports with
  `NO_NAVSTART` were discarded and retried. Raw JSON reports are kept outside
  the repository.
- Benchmark index varied by route: 918–1,145 on `/`, 741–2,061 on `/cv`, and
  1,939–2,332 on `/projects/birana-1`. These are single-machine lab numbers;
  the wider CV spread makes its blocking-time median especially noisy.

## Comparison

Baseline values are the `d438df9` numbers recorded in
[`phase2-performance.md`](./phase2-performance.md). Step 1 fixed the `/cv`
layout shift before this pass, so the Step 2 comparison uses that post-Step-1
baseline.

| Route | Metric | `d438df9` | Step 2 median |
| --- | --- | ---: | ---: |
| `/` | Performance | 76 | 82 |
| `/` | LCP | 1.2 s | 1.23 s |
| `/` | TBT | 1,130 ms | 729 ms |
| `/` | CLS | 0 | 0 |
| `/cv` | Performance | 85 | 76 |
| `/cv` | LCP | 1.3 s | 1.21 s |
| `/cv` | TBT | 590 ms | 1,229 ms |
| `/cv` | CLS | 0.057 | 0 |
| `/projects/birana-1` | Performance | 82 | 93 |
| `/projects/birana-1` | LCP | 1.1 s | 0.92 s |
| `/projects/birana-1` | TBT | 730 ms | 335 ms |
| `/projects/birana-1` | CLS | 0 | 0 |

Accessibility, Best Practices, and SEO were 100/100/100 in the `d438df9`
audit. Step 2 medians are 100/100/100 on all three routes.

## Target status

- LCP < 2.0 s: met on all three routes.
- CLS < 0.02: met on all three routes. The `/cv` shift recorded at `d438df9`
  was removed by the Step 1 PDF toolbar change and stayed at 0 in this pass.
- Accessibility / Best Practices / SEO = 100: met on all three routes.
- Performance >= 85: met only on `/projects/birana-1` (93). `/` is 82 and `/cv`
  is 76, so this target is not met across the set.
- TBT < 600 ms: met only on `/projects/birana-1` (335 ms). `/` is 729 ms and
  `/cv` is 1,229 ms, so this target is not met across the set. The CV result is
  worse than its `d438df9` single-run value despite the lower measured LCP; the
  benchmark spread above means it should not be read as a clean regression
  signal.

## Verification

`npm run typecheck && npm run lint && npm run check:i18n && npm run check:links && npm run build`
passes. No new user-visible strings were introduced, so translation counts are
unchanged.
