# Restoring the 24.11.2026 source (29.11.2026)

The source of the work done between 25.10 and 24.11 was lost; only the published build
(artifact SXVALze5Dj7eMXdZ7bML5h, `assets/index-C3MUwUyT.js` + `index-B7L1PriV.css`) survived.
This branch rebuilds the source from that build, on top of the 25.10 git history.

## What was done

- **JavaScript.** The 24.11 bundle was split into its top-level declarations and matched to the
  25.10 build (built again with a source map). Unchanged declarations keep their original
  25.10 files untouched (full TypeScript). Every file that changed was regenerated from the
  bundle: minified calls were turned back into JSX, imports and exports were rebuilt, and
  names were recovered from the 25.10 source map wherever the code lines up. New code that has
  no 25.10 counterpart got descriptive placeholder names (`...View`, `...Glyph`, `helper_N`,
  `value_N`); rename them when touching that code.
- Regenerated files start with `// @ts-nocheck` and a "Restored from the 24.11.2026 build"
  comment. They have no TypeScript types.
- **Digits JSX runtime.** 24.11 compiled all JSX through a small runtime that wraps digits inside
  Hebrew text in `.bv2-num` spans (the "digits 10% smaller" rule). It is restored as
  `lib/jsx-digits/jsx-runtime.ts` and enabled in `vite.static.config.ts` and
  `vite.gallery.config.ts` with `react({jsxImportSource:'@/lib/jsx-digits'})`.
- New small modules split out so module start-up order stays safe: `lib/demo-reset.ts`,
  `lib/summary-drafts.ts`.
- **CSS.** Each rule of the 24.11 stylesheet was assigned back to its source file (matched
  against each 25.10 file compiled on its own). Files that changed were rewritten from the
  24.11 rules with the values kept byte-identical (original comments in those files are gone).
  Verified: every app rule exists, and the order inside every cascade layer is identical.

## Verification

- The rebuilt bundle is within 0.1% of the 24.11 bundle size.
- An automatic differential crawl opened the 24.11 build and the restored build side by side
  for 11 roles (admin, traffic, traffic manager, account, account manager, art, copy, studio,
  social manager, creative director, studio manager), clicked up to 45 controls per role in both
  (471 screens), and compared screenshots. The control lists were identical for every role and no
  page errors occurred. The few pixel differences were timing (fonts, animations, smooth scroll)
  and disappeared when the same steps were re-run with longer waits.
- Dev server (`pnpm dev`) works with the digits runtime (`lib/jsx-digits/jsx-dev-runtime.ts`).

## Rebuilding the restored source

The scripts used for the restore are not part of the app. If something has to be checked against
the 24.11 build again, the built files are in the published artifact SXVALze5Dj7eMXdZ7bML5h.
