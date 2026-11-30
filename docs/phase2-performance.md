# Phase 2 — performance pass

## Scope

This pass reduced client work and rendering cost without adding runtime dependencies,
analytics, or new translatable strings. The public editor and publish flow were left
unchanged, and the CSP remains static.

## Changes

- The GitHub feed is fetched once on the server and streamed through `Suspense`.
  `GitHubActivity` now receives repository data as a prop; `undefined` means loading
  and `null` means failure. The `/api/github` proxy reuses the same validated fetch
  helper and keeps its hourly cache header.
- The project lightbox dialog is loaded with a plain runtime `import()` only after a
  visitor opens a gallery. Focus trapping, keyboard navigation, trigger return focus,
  and layout are preserved.
- The decorative technology constellation is mounted only when it approaches the
  viewport. A size-stable placeholder prevents layout shift.
- Scroll-reveal setup is deferred to idle time. The visibility pause hook remains
  immediate because it is cheap and prevents background animation work.
- Mobile rendering is cheaper: glass blur and liquid-gradient animation are reduced,
  aurora blur radii are lower, and off-screen sections use `content-visibility: auto`.
- Image variants now include a 384 px width, omit unused 4K device widths, and are
  cached for 30 days.

## Local mobile Lighthouse results

Measured against `next start` with desktop Chrome mobile emulation (412 × 823,
4× CPU slowdown, simulated throttling). Raw JSON reports were kept outside the
repository.

| Route | Before score | After score | Before LCP | After LCP | Before TBT | After TBT | Before CLS | After CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 59 | 76 | 3.0 s | 1.2 s | 2,390 ms | 1,130 ms | 0 | 0 |
| `/cv` | 94 | 85 | 2.0 s | 1.3 s | 120 ms | 590 ms | 0 | 0.057 |
| `/projects/birana-1` | 78 | 82 | 1.0 s | 1.1 s | 690 ms | 730 ms | 0 | 0 |

Homepage JavaScript after the pass: 13 requests / 234,531 B transferred, compared
with 12 requests / 215 KiB before. The reduction in blocking time comes from moving
work off the critical path, not from a smaller aggregate JavaScript payload.

## Target status

- LCP < 2.0 s: met on all three measured routes.
- CLS < 0.02: met on `/` and `/projects/birana-1`; not consistently met on `/cv`.
  Lighthouse reports an intermittent ~0.057 shift of the CV intro copy. Several
  mitigations were tried (font preload, reserved title/intro space, fixed navbar,
  mobile blur changes) and reverted because they did not reliably remove it.
- INP < 200 ms: not directly measurable in Lighthouse lab mode; TBT is used as a
  proxy and remains above the 200 ms target on all routes.
- Mobile Lighthouse Performance >= 95: not met locally. The remaining cost is
  React hydration and style/layout under 4× CPU throttling.

## Follow-up options

1. Convert the public sections to server-rendered HTML with a DOM-based language
   swap, hydrating editor and interaction islands only when needed. This is the
   largest remaining win but needs a separate phase and careful editor regression
   testing.
2. Re-audit `/cv` CLS on the deployed URL; local emulation may be over-reporting a
   font or PDF-viewer shift.
3. Revisit typography loading strategy only with visual review, since changing
   `font-display` to `optional` did not improve CLS locally.

## Verification

`npm run typecheck && npm run lint && npm run check:i18n && npm run check:links && npm run build`
passes. No new user-facing strings were introduced, so translation counts remain
175 code strings and 219 content strings.
