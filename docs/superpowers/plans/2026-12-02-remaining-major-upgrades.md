# Remaining Major Upgrades Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring every remaining outdated dependency to its latest major without a visible or functional regression on the site.

**Architecture:** Four independent PRs, lowest risk first, each merged and deployed before the next starts. With no test suite, each task is gated by `pnpm check`, `pnpm build` and a smoke run against a local mock Directus, plus screenshots for anything visual.

**Tech Stack:** SvelteKit 3, Svelte 5, Vite 8, pnpm 10, Tailwind, bits-ui (shadcn-svelte), Directus, Docker (Node 24) on CapRover.

**Spec:** the request "do the remaining majors, planned in an adequate order"; state of `origin/main` at `348f4fd`.

| PR | Tasks | Risk |
|---|---|---|
| A: housekeeping | 1-4 | Low |
| B: UI library | 5 | Medium |
| C: Tailwind 4 | 6-7 | High (visual) |
| D: Directus SDK | 8 | Depends on server version |

PR D does not depend on B or C and can move earlier.

## Global Constraints

- Branch each PR from a fresh `origin/main`; never push or merge without the owner's go-ahead.
- Local Node must be `>=24.15.0` (`sveltekit-embed` 0.1 requires it; `.npmrc` has `engine-strict=true`).
- TypeScript stays on `6.x`: `typescript-eslint` requires `<6.1.0`.
- `vaul-svelte` stays on `1.0.0-next.7`.
- `pnpm check` baseline: exactly 1 error (`src/lib/types/client.ts`, `isDirectusError`). No new errors.
- `pnpm build` and `pnpm audit` pass at the end of every task.
- Do not read or copy `.env`; checks against real data are run by the owner.
- Running a downloaded codemod (`@tailwindcss/upgrade`, `shadcn-svelte`) needs the owner's permission; if refused, the owner runs it or the change is made by hand.

## Review Focus

- A fluid heading at 320px or 1920px: same size as before, no overflow.
- The mobile drawer and desktop dropdown: open, close, keyboard focus and Escape still work.
- Dark and light mode: borders, rings and placeholders keep their colours.
- Firefox: scroll-driven animations still run (see commit `91eb5c9`).
- Login and profile update against the real Directus server: tokens and payloads still accepted.

---

### Task 1: Node, durable smoke harness, `plyr`, `sveltekit-embed`

**Files:**
- Create: `scripts/mock-directus.js`, `scripts/smoke.js`
- Modify: `package.json` (scripts `mock`, `smoke`; `engines.node`), `pnpm-lock.yaml`

**Interfaces:**
- Produces: `pnpm mock` serves a fake Directus on `:8055`; `pnpm smoke <baseUrl>` exits non-zero unless `/`, `/test`, `/login`, `/signin`, `/api/sitemap.xml` return 200. All later tasks use both.

- [ ] **Step 1 (owner):** `nvm install 24` then `nvm use <installed version>`; `node -v` prints `>=24.15.0`.
- [ ] **Step 2:** Write the mock. Endpoints: `/settings`, `/auth/login`, `/items/menus/:id`, `/items/homepage`, `/items/categories`, `/items/pages`, `/items/projets`, `/files/:id`, `/assets/:id`. Fixtures include at least one project, one image, one video, a gallery and a nested menu item, so carousel, Plyr and dropdown render. Homepage and pages carry `date_updated`; page `editor.content` is an array.
- [ ] **Step 3:** Write `smoke.js`, build with `PUBLIC_DIRECTUS_URL=http://localhost:8055`, run `node build`, run `pnpm smoke http://localhost:3000`. Expected: all 200.
- [ ] **Step 4:** Save baseline screenshots at 375px and 1440px, light and dark, for `/`, a project page, `/login`, the open menu. Keep them outside git.
- [ ] **Step 5:** `pnpm add plyr@^3.8.5` and `pnpm add -D sveltekit-embed@^0.1.0`; set `"engines": {"node": ">=24.15.0"}`; confirm `node:24-alpine` satisfies it with `docker build .`.
- [ ] **Step 6:** Check, build, smoke; verify a Vimeo/YouTube embed and a Plyr video render. Commit.

### Task 2: Icons and unused `runed`

**Files:** Modify the 17 files importing `lucide-svelte` (forms, navigation, `ui/*`, `ProjectCard`, `SectionNudge`, `CookieConsent`, project page), `package.json`.

- [ ] **Step 1:** `pnpm remove lucide-svelte runed` (`runed` has no import in the project); `pnpm add -D @lucide/svelte@^1`.
- [ ] **Step 2:** Rewrite to per-icon imports `@lucide/svelte/icons/<kebab-name>`; `Loader2` becomes `loader-circle`.
- [ ] **Step 3:** `git grep lucide-svelte -- src package.json` prints nothing; check, build, smoke; icons visible in nav, forms, carousel. Commit.

### Task 3: Lint and format tooling

**Files:** Modify `package.json`, `eslint.config.js`, `.prettierrc` if the plugins require it.

- [ ] **Step 1:** Record the baseline: `pnpm exec eslint .` problem count and `pnpm exec prettier --check .` file count.
- [ ] **Step 2:** `pnpm add -D eslint@^10 @eslint/js@^10 globals@^17 prettier-plugin-svelte@^4 prettier-plugin-tailwindcss@^0.8` (`@eslint/js` is imported by the config but not declared today).
- [ ] **Step 3:** Both commands run without a configuration crash. New findings are listed in the PR, not mass-fixed; no repo-wide reformat in this PR.
- [ ] **Step 4:** Check, build, audit. Commit.

### Task 4: `svelte-intersection-observer` 2

**Files:** Modify `src/lib/components/layout/Section.svelte`, `src/lib/components/editor/components/AnimatedHeading.svelte`.

- [ ] **Step 1:** Read the 2.x changelog in the installed package; adapt both usages (`element`, `once`, `rootMargin`, `bind:intersecting`).
- [ ] **Step 2:** Check, build, smoke; headings animate on entering the viewport and `once` sections do not replay. Commit. Open PR A.

### Task 5: `bits-ui` 2

**Files:** Modify `src/lib/components/ui/**` (accordion, checkbox, dialog, sheet, dropdown-menu, label, form and the type-only imports), their consumers in `navigation/`, `package.json`.

- [ ] **Step 1:** Read the 2.0.0 release notes from the `huntabyte/bits-ui` repository (the docs migration page only covers 0.x to 1.x); list each breaking change that touches a component above, in the PR description.
- [ ] **Step 2:** `pnpm add -D bits-ui@^2 @internationalized/date@^3`.
- [ ] **Step 3:** Fix until `pnpm check` is back to baseline. Hand-edit; do not overwrite components with the shadcn CLI.
- [ ] **Step 4:** In the browser: dropdown, mobile drawer, dialog, accordion (height animation uses `--bits-accordion-content-height`), checkbox; each with mouse and keyboard. Commit. Open PR B.

### Task 6: Replace `fluid-tailwind` (still on Tailwind 3)

`fluid-tailwind` only supports Tailwind `^3.2.0` and names no successor, so it goes first, where output can be compared exactly.

**Files:** Create `src/lib/style/fluid.pcss`; modify `src/lib/style/typography.pcss`, `ContactMarquee.svelte`, `src/routes/+error.svelte`, `src/routes/+page.svelte`, `src/routes/maintenance/+page.svelte`, `src/app.pcss`, `tailwind.config.ts`, `package.json`.

**Interfaces:**
- Produces: one named class per distinct `~…/…` utility, with the `clamp()` declarations copied from the current built CSS; the theme keeps the same `screens` and `fontSize` values, written literally in `tailwind.config.ts`.

- [ ] **Step 1:** Build and extract the generated CSS for every `~` utility, plus the resolved `screens` and `fontSize` theme.
- [ ] **Step 2:** Write the classes and literal theme values; remove `fluid`, `extract` and the dependency.
- [ ] **Step 3:** Built CSS has the same `clamp()` values; screenshots at 375px and 1440px match baseline. Commit.

### Task 7: Tailwind 4

**Files:** Modify `src/app.pcss`, `src/lib/style/*.pcss`, `.svelte` files with `lang="postcss"` (including `EditProfile`, `Footer`, `NavItemFragment`), `vite.config.ts`, `components.json`, `src/lib/logic/utils.ts`, `package.json`; delete `postcss.config.js`, then `tailwind.config.ts`.

- [ ] **Step 1 (owner decision):** accept the browser floor Safari 16.4, Chrome 111, Firefox 128. If not, stop here and stay on 3.4.
- [ ] **Step 2:** Run `pnpm dlx @tailwindcss/upgrade` (permission needed) and review the whole diff.
- [ ] **Step 3:** `pnpm add -D @tailwindcss/vite tailwind-merge@^3 tailwind-variants@^3 tw-animate-css`; remove `tailwindcss-animate`, `autoprefixer`, `postcss.config.js`. Use `tailwind-variants` 4 instead of 3 only if its changelog shows no change to `tv()` as used in `alert`, `badge`, `button`, `sheet-content`.
- [ ] **Step 4:** Move the theme to CSS: variables in `:root`/`.dark`, `@theme inline`, `@custom-variant dark (&:is(.dark *));`; carry over container, `aspectRatio`, grid rows, `dropShadow.glow`, the three keyframes, fluid screens and font sizes; replace `safelist: ["dark"]` with `@source inline("dark")`.
- [ ] **Step 5:** Add `@reference` to every separately compiled style block using `@apply`.
- [ ] **Step 6:** Check, build, smoke; compare all baseline screenshots; run the Review Focus visual items in Firefox and Chrome. Commit. Open PR C.

### Task 8: Directus SDK

**Files:** Modify `package.json`, `src/lib/types/client.ts` (regenerated), `src/lib/logic/directus.ts` and the other SDK importers, `scripts/directus-sync.js` if needed.

- [ ] **Step 1 (owner):** give the server version (Directus admin, Settings).
- [ ] **Step 2:** From the SDK release notes, pick the newest SDK compatible with that server. If it needs a server upgrade, plan that separately with a database backup; do not do it here.
- [ ] **Step 3:** `pnpm add -D @directus/sdk@<chosen>`.
- [ ] **Step 4 (owner):** `pnpm pullTypes` (needs the token in `.env`).
- [ ] **Step 5:** `pnpm check` reports no new error (the `isDirectusError` one may disappear); build, smoke.
- [ ] **Step 6 (owner):** against the real server: home, a project, login, profile update, contact form, logout, sitemap. Commit. Open PR D.

## Not planned

- TypeScript 7: wait for `typescript-eslint` support.
- Moving off deprecated `$env/dynamic/public` inside `@lukulent/svelte-umami` and the deprecated `inspector` option: not version upgrades.
