# Baseline audit — before optimization

Date: 2026-11-30  
Site audited: <https://henok-portfolio-plum.vercel.app>  
Commit/revision audited: current deployed build corresponding to local `c3e65f4` (`main` in sync with `origin/main` at audit start).

This is the Phase 0 baseline. No application code was changed for this audit.

## Method

- **Lighthouse CLI:** 13.6.0
- **Mode:** mobile, simulated throttling
- **Viewport emulation:** 412 × 823, device scale factor 1.75
- **Throttling:** 150 ms RTT, 1,638.4 Kbps throughput, 4× CPU slowdown
- **Categories:** Performance, Accessibility, Best Practices, SEO
- **Pages:** `/`, `/cv`, `/projects/birana-1`
- **Bundle analysis:** local production build with Next.js 16.4.6 (Turbopack) plus Lighthouse network waterfall. No bundle-analyzer dependency was added.
- **Viewport/layout checks:** headless Chrome at 360, 390, 768, 1024 and 1440 px.

Lighthouse mobile lab runs did **not** report an INP audit value. TBT is the available lab proxy for the Phase 2 INP target.

## Lighthouse results

| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | Initial JS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 59 | 100 | 100 | 100 | 3.0 s | 0 | 2,390 ms | 12 requests, 215 KiB transferred |
| `/cv` | 94 | 100 | 100 | 100 | 2.0 s | 0 | 120 ms | 16 requests, 290 KiB transferred |
| `/projects/birana-1` | 78 | 100 | 100 | 100 | 1.0 s | 0 | 690 ms | 13 requests, 220 KiB transferred |

Supporting lab metrics:

| Page | FCP | Speed Index | Total transfer | LCP element |
| --- | ---: | ---: | ---: | --- |
| `/` | 1.3 s | 6.9 s | 380 KiB | Hero headline paragraph (`p.KTD73a_headline`) |
| `/cv` | 2.0 s | 4.5 s | 455 KiB | CV intro paragraph (`p.vSHQBG_intro`) |
| `/projects/birana-1` | 1.0 s | 5.6 s | 381 KiB | Case-study lede paragraph (`p.Ikv7rW_lede`) |

LCP breakdown:

| Page | TTFB | Element render delay |
| --- | ---: | ---: |
| `/` | 445 ms | 3,545 ms |
| `/cv` | 508 ms | 1,633 ms |
| `/projects/birana-1` | 459 ms | 2,888 ms |

The baseline LCP element is text on all three pages, not an image. Render delay, rather than image download time, dominates LCP.

### Target gaps

| Target | Baseline status |
| --- | --- |
| Performance ≥ 95 | `/` 59, `/cv` 94, Birana 78 — all below target |
| LCP < 2.0 s | `/` 3.0 s, `/cv` 2.0 s, Birana 1.0 s — home fails; `/cv` is marginal |
| CLS < 0.02 | 0 on all three pages — met |
| INP < 200 ms | Not available from this lab run; TBT is elevated at 2,390 ms on `/` |

## Bundle analysis

### Production build

`npm run build` completed with Next.js 16.4.6 (Turbopack). Route summary:

- `/`, `/cv`, `/api/github`, `/robots.txt`, `/sitemap.xml`, `/icon.svg`, `/opengraph-image` and `/_not-found` are static.
- `/projects/birana-1`, `/projects/smartcv` and `/projects/mesob-connect` are statically generated with `generateStaticParams`.
- `/api/github` has a 1-hour revalidate window.
- Auth, contact and publish routes are dynamic server routes.

### Lighthouse network waterfall

Homepage JavaScript chunks:

| Chunk | Transfer | Raw | Unused (Lighthouse estimate) |
| --- | ---: | ---: | ---: |
| `3gw6ncll6u_9l.js` | 72 KiB | 223 KiB | 26 KiB |
| `20lbtj7vngh7e.js` | 44 KiB | 156 KiB | — |
| `1qc69awaw8zh3.js` | 32 KiB | 152 KiB | — |
| `3sr_mikgl3un3.js` | 14 KiB | 48 KiB | — |
| `2z0tq4hlj330u.js` | 11 KiB | 28 KiB | — |
| 7 smaller chunks | 42 KiB | 125 KiB | — |
| **Total** | **215 KiB** | **732 KiB** | **26 KiB reported** |

`/projects/birana-1` uses essentially the same chunks plus a case-study chunk (`3htljl933c379.js`, 4 KiB transfer / 13 KiB raw): **220 KiB transferred across 13 requests**. Lighthouse did not report unused JavaScript on that route.

`/cv` loads the same application chunks plus Chrome's PDF viewer assets (`pdf_viewer_wrapper.js`, `shared.rollup.js`, `bindings.js`, `lit.rollup.js` and supporting scripts): **290 KiB transferred across 16 requests**. Lighthouse estimated 29 KiB unused, again in `3gw6ncll6u_9l.js`.

Other Lighthouse diagnostics worth carrying into Phase 2:

- Home bootup time: 1.6 s; main-thread work: 11.5 s.
- Birana bootup/main-thread work: 4.1 s.
- Both `/` and `/projects/birana-1` report a render-blocking insight of about 70 ms.
- `legacy-javascript-insight` estimates about 14 KiB of avoidable legacy syntax on all three routes.
- Observed optimized image requests on the live pages were `w=640` for the portrait and `w=750` for the Birana image. No `w=3840` request appeared in these production Lighthouse runs.

## Viewport and layout checks

Checked at **360, 390, 768, 1024 and 1440 px** for `/`, `/cv` and `/projects/birana-1`.

| Check | Result |
| --- | --- |
| Document horizontal scroll | None on any page at any width; `documentElement.scrollWidth` equaled viewport width in all 15 checks |
| Runtime page errors | 0 in all 15 checks |
| `/cv` content overflow | None detected |
| Birana case-study content overflow | None detected |
| Homepage DOM overflow | Detected only in the hero shell/card wrap and intentional off-screen contact honeypot; the hero overflow comes from decorative pseudo-element insets/blur and is clipped before it creates page scroll |

No page-level layout breakage was detected by the DOM geometry checks at the requested widths.

## Baseline conclusions

1. The largest problem is main-thread JavaScript cost, especially on `/`: TBT is 2,390 ms despite only 215 KiB of transferred JS.
2. CLS is already clean and must be preserved.
3. LCP is text and is dominated by render delay; font loading and client work are more relevant than image bytes on these three routes.
4. The homepage's 72 KiB transferred / 223 KiB raw chunk is the clearest code-splitting target; the editor gesture, lightbox and constellation should not be in the initial visitor bundle.
5. `/cv` inherits Chrome PDF viewer cost; Phase 3 mobile detection should avoid presenting an empty frame on unsupported browsers.
6. No horizontal-scroll regression exists in the current production build at the tested widths.
