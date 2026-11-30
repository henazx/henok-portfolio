# Content TODOs — not published

These notes are for review only. They are not copied into `data/content.json` and do not appear on the public site.

## Needs real information from Henok

- **Birana real usage results.** The case study now states only verified product facts and test counts. Add real usage numbers, feedback, or a named business only when they can be backed up.
- **Google UX Design Certificate.** The About copy mentions this certificate, but the Certifications section currently lists only the four Udacity certificates (Data Science, AI, Programming, Android). Add the Google certificate when its official name, date, and link are available.
- **Project screenshots.** See the Phase 4 report for the exact screenshot list. Stylised previews should stay until real captures are supplied.

## Added or changed in Phase 1 — Amharic needs native review

Best-effort Amharic was added to `locales/am.json` for these exact English keys:

1. `I bring hands-on IT operations experience to building practical web applications, with continuous learning and close attention to how people use them.`
2. `A Computer Science foundation, supported by focused certificates in data science, artificial intelligence, programming, and Android development.`
3. `Free browser-based invoicing app for Ethiopian businesses. Amharic and English, Ethiopian and Gregorian calendars, VAT, turnover and withholding tax. No backend; data stays on your device.`
4. `Vanilla HTML, CSS, and JavaScript, with no frameworks, dependencies, or build step. The app stays small and fast on low-end phones and slow connections.`
5. `No backend. Data lives in the browser's local storage, with backup and restore because data does not sync across devices.`
6. `Money is stored as integer cents to prevent floating-point rounding errors when adding tax and discounts.`
7. `The Ethiopian calendar was written from scratch using Julian Day Numbers, so leap years and conversions could be tested directly instead of relying on a library.`
8. `Print-to-PDF uses the browser's print engine rather than a PDF library because many libraries render Ge'ez script badly.`
9. `A service worker uses network-first caching so the app works offline and users still get new versions after an update.`
10. `Static hosting on Vercel keeps the site fast and cheap to host because there is nothing to run on a server.`
11. `Converting between Ethiopian and Gregorian dates. The Ethiopian calendar has 13 months, and the short last month has 5 or 6 days depending on the year. I built and tested the conversion against known dates and across 20 years of round trips.`
12. `Birana is a working, installable invoicing app with no dependencies and no backend, deployed at https://birana.vercel.app/. It has automated tests for money calculations (15), the calendar (13), and recurring invoices (6), and all 444 interface strings exist in both English and Amharic.`
13. `Birana case study`

Brand and technology names (VAT, Turnover, Withholding, backend, vanilla HTML/CSS/JavaScript, Julian Day Numbers, PDF, service worker, network-first caching, static hosting, Vercel) were intentionally kept in English.
