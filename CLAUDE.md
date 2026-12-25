# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Nx monorepo (npm, Node version in `.node-version`) for `ngx-breakpoint-observer`, an Angular library of signal-based breakpoint and media query utilities modelled on VueUse. It has two Nx projects:

- `libs-ngx-breakpoint-observer` (`libs/ngx-breakpoint-observer`): the published package. The Nx project name differs from the npm name.
- `demo` (`apps/demo`): zoneless Angular + Tailwind demo site, deployed to GitHub Pages by CI on push to `master`.

## Commands

| Task                   | Command                                                                          |
| ---------------------- | -------------------------------------------------------------------------------- |
| Install                | `npm ci`                                                                         |
| Serve the demo         | `npm run start:demo`                                                             |
| Build everything       | `npm run build`                                                                  |
| Build the library only | `npm run build:package` (output in `dist/libs/ngx-breakpoint-observer`)          |
| Run all tests          | `npm test`                                                                       |
| Run one test file      | `npx nx test libs-ngx-breakpoint-observer --testFile=inject-media-query.spec.ts` |
| Run tests by name      | `npx nx test libs-ngx-breakpoint-observer -t "test name"`                        |
| Lint                   | `npx nx run-many --target lint --all`                                            |
| Check / fix formatting | `npx prettier --check .` / `npm run prettify`                                    |

- Specs only cover `injectMediaQuery` and the signal arguments of `injectBreakpoints`. The demo and the deprecated `observe*` functions have none, and `nx.json` sets `passWithNoTests`, so their green runs prove nothing.
- CI runs the Prettier check, builds and tests, but not lint. Lint currently fails on the library with two `@nx/dependency-checks` errors in its `package.json` (`@angular/common` and `tslib` reported as unused).
- `npm ci` runs the `prepare` script, which points git at `.githooks`; the pre-commit hook formats staged files with Prettier through lint-staged.

## Library architecture

The public API is whatever `libs/ngx-breakpoint-observer/src/index.ts` exports; `src/lib/utils` is deliberately internal. The demo imports the library by its package name, which `tsconfig.base.json` maps to the source, so no library build is needed to serve it.

There are two parallel implementations:

- `injectBreakpoints` / `injectMediaQuery`: the current API.
- `observeBreakpoints` / `observeMediaQuery`: deprecated, to be removed in 4.0.0. `observe-breakpoints.ts` is a near-copy of `inject-breakpoints.ts`, so a fix to the shared logic may be needed in both.

In both, the breakpoints function only builds media query strings and delegates each one to its media query function, which owns the `matchMedia` listener. Consequences:

- Every signal-returning call (`greaterOrEqual`, `between`, `current`, `active`, and the shortcut getters such as `.lg`) registers new listeners and must run in an injection context. Read them once into a field, never in a template or a `computed`.
- The `is*` methods (`isGreater`, `isInBetween`, ...) are one-off boolean checks, not signals.
- Exclusive bounds are expressed by shifting the value by 0.1 with `increaseWithUnit`, which also handles string values with units such as `'40em'`.
- `active()` returns the last matching key, so breakpoint maps must be declared in ascending order.
- `window` is optional everywhere (`defaultWindow` is `undefined` outside the browser), in which case results are `false`. Pass `options.window` to use a fake window in tests or an iframe's window.

Arguments typed `MaybeSignalOrGetter` are resolved with `toValue`, and both implementations follow signal changes through an `effect`, so results update when effects flush (`TestBed.flushEffects()` in tests). They differ at creation: `injectMediaQuery` resolves the query and subscribes synchronously, so its initial value is correct immediately, while `observeMediaQuery` returns `false` until its first effect run.

## Keeping things in sync

- The root `README.md` and `libs/ngx-breakpoint-observer/README.md` (the one published to npm) are identical copies. The same usage snippets also appear as strings in `apps/demo/src/app/components/usage.ts`.
- The released version lives in `libs/ngx-breakpoint-observer/package.json`; the root `package.json` stays at `0.0.0`.
- The library declares `@angular/core >=16` as a peer dependency while the workspace builds with Angular 19, so avoid newer Angular APIs in library code.
- Demo components use the `demo-` selector prefix and class names without a `Component` suffix.
