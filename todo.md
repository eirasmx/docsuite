# Todo

## Pending

- [ ] Per app theme colour: the editor header, active tab underline and accent button are tinted in the dark theme only (bin/apply-app-target.mjs writeEditorAccent). The PDF viewer ships in the shared core and stays grey, and the toolbar and side panels stay grey by design. Verify the result on a real build and add a unit test for writeEditorAccent once bin/apply-app-target.d.mts exists.
- [ ] Per app icons: manifest and sw.js still use the shared document icons in public/icons. Needs one icon set per app, then bin/build-app-icons.mjs extended and apply-app-target.mjs pointing each manifest at its own set.
- [ ] Playwright: playwright.config.ts, playwright.docker.config.ts, playwright.pages.config.ts, playwright.prod.config.ts and test/e2e/sw-silent-update.spec.ts assume one `dist`. Make them take APP_TARGET and serve dist/<app>.
- [ ] bin/serve-pages-dev.sh serves `dist`. Point it at dist/<app>.
- [ ] Remove the unused marketing landing: index.html, landing.css, home.css, lang-switch.js, landing-prefetch.js, open-local.js, history-recent.js and the generated pages (bin/pages, content/) once history.html no longer depends on them.
- [ ] lib/web-mcp.ts OPENABLE_EXTENSIONS still lists every format. Narrow it to the app's formats with the list in lib/app-target.ts.
- [ ] `public/sw.js` and `public/_headers` still describe all three editors in comments. Update wording after the first verified build.

## Known Issues

- [ ] Arial 12 as the default is done for blank Word documents only (lib/onlyoffice/default-text-style.ts, unverified in a running editor). Excel and PowerPoint still use the engine defaults. Their blank documents come from binaries embedded in sdkjs/cell and sdkjs/slide, and this build exposes no confirmed call to change the default font there. Needs a running editor to find the right hook.
- [ ] Tests that still expect the New and Open start screen or the dark follow behaviour have not been updated or run: test/e2e specs that open a bare /editor and wait for #upload-button or the New button, and any e2e that checks theme-dark follows the site. The start screen is now only the failure fallback.
- [ ] First Vercel deploy of the `demo` branch is unverified. Check that `/sdkjs/common/wasm/x2t/x2t.wasm.br` is served with `Content-Encoding: br` and that the editor reaches a blank document. Vercel may not pass a custom Content-Encoding through on a static file, and the deployment size must fit the plan's limits. Affects bin/demo/vercel.json.
- [ ] The split and the release workflow have not been run end to end. bin/split-core.mjs was checked only against small fixtures, and test/unit/split-core.test.ts has not been run because dependencies were not installable here.
- [ ] bin/bundle_single_html.js fails with RangeError: Invalid string length on a full app build, because the whole app is base64 encoded into one string. Remove it and the build:single script, or limit it to a small subset.
- [ ] Every app still ships the generated marketing pages (locale folders, help, open/*, convert/*) because generatedPages() still runs in vite.config.ts. Drop it for the app builds to shrink each zip.
- [ ] Unit tests pinned to the combined app will fail: landing-pages, generated-pages, hosting-contract, ci-artifacts, sw-offline-editor, sw-boot-precache and any test that imports lib/ui.ts expecting three New buttons. Not run yet because dependencies were not installable in the environment that made this change.
- [ ] The full build (pnpm build:word, build:excel, build:slides) has not been run. Verify each dist/<app> opens a new file, opens a PDF, works offline after first load, and that the service worker installs without a 404 during precache.
- [ ] Translations of "New Word", "New Excel", "New PowerPoint" are reused unchanged. The Slides app is labelled "New PowerPoint" on its button.
