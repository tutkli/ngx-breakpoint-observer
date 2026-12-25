# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Angular CLI workspace (pnpm, Node version in `.node-version`) for `ngx-breakpoint-observer`, an Angular library of signal-based breakpoint and media query utilities modelled on VueUse. `angular.json` has two projects:

- `ngx-breakpoint-observer` (`libs/ngx-breakpoint-observer`): the published package.
- `demo` (`apps/demo`): zoneless Angular + Tailwind demo site, deployed to GitHub Pages.

## Commands

| Task                   | Command                                                         |
| ---------------------- | --------------------------------------------------------------- |
| Install                | `pnpm install`                                                  |
| Serve the demo         | `pnpm start`                                                    |
| Build everything       | `pnpm run build`                                                |
| Build the library only | `pnpm run build:lib` (output in `dist/ngx-breakpoint-observer`) |
| Run all tests          | `pnpm test`                                                     |
| Run one test file      | `pnpm test --include "**/inject-media-query.spec.ts"`           |
| Run tests by name      | `pnpm test --filter "test name"`                                |
| Lint                   | `pnpm run lint`                                                 |
| Check / fix formatting | `pnpm run format:check` / `pnpm run format`                     |

- Tests run on Vitest through the `@angular/build:unit-test` builder. Only the library has specs.
- The pre-commit hook formats staged files with Prettier through lint-staged. The `prepare` script points git at `.githooks`.

## Dependencies

`pnpm-workspace.yaml` hardens installs: versions younger than 7 days are rejected, a drop in publishing trust is an error, and dependency build scripts fail the install until reviewed in `allowBuilds`. Do not relax these settings to get an install through; pick an older version or ask.

Versions are exact. TypeScript must stay in the range that `@angular/compiler-cli` accepts. Dependabot ignores newer versions in `.github/dependabot.yml`; raise that limit when an Angular update widens the range.

## Library architecture

The public API is whatever `libs/ngx-breakpoint-observer/src/index.ts` exports; `src/lib/utils` is deliberately internal. The demo imports the library by its package name, which `tsconfig.json` maps to the source, so no library build is needed to serve it.

`injectBreakpoints` only builds media query strings and delegates each one to `injectMediaQuery`, which owns the `matchMedia` listener. Consequences:

- Every signal-returning call (`greaterOrEqual`, `between`, `current`, `active`, and the shortcut getters such as `.lg`) registers new listeners and must run in an injection context. Read them once into a field, never in a template or a `computed`.
- The `is*` methods (`isGreater`, `isInBetween`, ...) are one-off boolean checks, not signals.
- Exclusive bounds are expressed by shifting the value with `shiftLength`: 0.1 for pixels, 0.01 for other units.
- `current()` and `active()` follow `strategy` like the shortcuts, and sort breakpoints by their value in pixels. A map with units that `toPixels` cannot convert keeps its declaration order.
- With `ssrWidth`, queries are evaluated by `matchesWidth` until `afterNextRender`, also in the browser, so that hydration matches the server. `ssr-width.spec.ts` covers it with a real server render.
- `window` is optional everywhere (`defaultWindow` is `undefined` outside the browser), in which case results are `false` unless `ssrWidth` is set. Pass `options.window` to use a fake window in tests or an iframe's window.

Arguments typed `MaybeSignalOrGetter` are resolved with `toValue`. `injectMediaQuery` subscribes synchronously, so its initial value is correct immediately, and follows signal changes through an `effect`, so later results update when effects flush (`TestBed.tick()` in tests).

## CI and release

- `ci.yml` runs formatting, lint, tests and builds. `docs.yml` deploys the demo from `master`.
- `release.yml` runs on `v*` tags and publishes to npm through trusted publishing, with no token. Its filename and the `npm` environment are part of the npm configuration, so renaming either breaks publishing.
- Use the `/release` skill for changelogs and releases. Never publish from a local machine.
- Actions are pinned to a commit SHA.

## Keeping things in sync

- The usage snippets in the root `README.md` also appear as strings in `apps/demo/src/app/components/usage.ts`. The library build copies `README.md`, `LICENSE` and `CHANGELOG.md` from the root into the package.
- The released version lives in `libs/ngx-breakpoint-observer/package.json`; the root `package.json` stays at `0.0.0`.
- The library declares `@angular/core >=20` as a peer dependency while the workspace builds with a newer Angular, so avoid newer Angular APIs in library code.
- Demo components use the `demo-` selector prefix and class names without a `Component` suffix.
