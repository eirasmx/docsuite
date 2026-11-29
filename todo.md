# Todo

## Pending
- [ ] Per app theme colour: only the browser and installed app chrome is tinted (manifest and theme-color meta). The in-app UI stays monochrome by design; the editor toolbar already uses the classic Office colours per app.
- [ ] Per app icons: manifest and sw.js still use the shared document icons in public/icons. Needs one icon set per app, then bin/build-app-icons.mjs extended and apply-app-target.mjs pointing each manifest at its own set.
- [ ] Playwright: playwright.config.ts, playwright.docker.config.ts, playwright.pages.config.ts, playwright.prod.config.ts and test/e2e/sw-silent-update.spec.ts assume one `dist`. Make them take APP_TARGET and serve dist/<app>.
- [ ] bin/serve-pages-dev.sh serves `dist`. Point it at dist/<app>.
- [ ] Remove the unused marketing landing: index.html, landing.css, home.css, lang-switch.js, landing-prefetch.js, open-local.js, history-recent.js and the generated pages (bin/pages, content/) once history.html no longer depends on them.
- [ ] lib/web-mcp.ts OPENABLE_EXTENSIONS still lists every format. Narrow it to the app's formats with the list in lib/app-target.ts.
- [ ] public/sw.js and public/_headers still describe all three editors in comments. Update wording after the first verified build.

## Known Issues
- [ ] Unit tests pinned to the combined app will fail: landing-pages, generated-pages, hosting-contract, ci-artifacts, sw-offline-editor, sw-boot-precache and any test that imports lib/ui.ts expecting three New buttons. Not run yet because dependencies were not installable in the environment that made this change.
- [ ] The full build (pnpm build:word, build:excel, build:slides) has not been run. Verify each dist/<app> opens a new file, opens a PDF, works offline after first load, and that the service worker installs without a 404 during precache.
- [ ] Translations of "New Word", "New Excel", "New PowerPoint" are reused unchanged. The Slides app is labelled "New PowerPoint" on its button.
