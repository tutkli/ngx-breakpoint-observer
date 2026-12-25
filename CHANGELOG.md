# Changelog

All notable changes to `ngx-breakpoint-observer` are documented here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [4.0.0] - 2026-12-25

### Breaking changes

- Require Angular 20 or later.
- Remove the deprecated `observeBreakpoints` and `observeMediaQuery`. Use `injectBreakpoints` and `injectMediaQuery`, which take the same arguments.
- Rename the type `ObserveBreakpointsOptions` to `InjectBreakpointsOptions`.
- `current()` and `active()` are typed with the breakpoint names instead of `string`.
- `current()` and `active()` follow `strategy: 'max-width'`. `current()` lists the breakpoints from the viewport width up and `active()` returns the smallest of them.
- Values of the type `Breakpoints` can also be signals or getters. Code that reads values from a variable of that type has to handle them.
- Exclusive bounds in units other than pixels are shifted by 0.01 instead of 0.1. `greater('40em')` now matches from 40.01em.

### Added

- `ssrWidth` option in `injectBreakpoints` and `injectMediaQuery`: the viewport width to assume on the server and during hydration.
- Breakpoint values can be signals or getters.
- Export the types `InjectBreakpointsReturn` and `InjectMediaQueryOptions`.
- Ship the license and the changelog in the npm package.

### Changed

- `current()` and `active()` order breakpoints by value, so maps no longer have to be declared in ascending order. Maps with units other than `px`, `em` and `rem` keep their declaration order.
- Drop the unused peer dependency on `@angular/common`.

### Fixed

- `injectMediaQuery` follows changes in the signals its query reads, and so do the methods of `injectBreakpoints` that take a signal. In v3 they kept the first value.
- The `is*` methods return `false` instead of throwing when the window has no `matchMedia`.
- Unitless strings, such as `'640'`, are pixels instead of producing an invalid media query.
- `greater`, `smaller` and `between` exclude the bound for values without a leading zero, such as `'.5rem'`.

## [3.0.0] - 2025-01-20

### Changed

- Update the project to Angular 19.

### Deprecated

- `observeBreakpoints` and `observeMediaQuery`, in favor of the new `injectBreakpoints` and `injectMediaQuery`.

## [2.0.0] - 2024-08-06

### Added

- Signals are accepted as breakpoints.
- `strategy` and `window` options.
- `active()`.
- Material and Bootstrap breakpoint presets.

[unreleased]: https://github.com/tutkli/ngx-breakpoint-observer/compare/v4.0.0...HEAD
[4.0.0]: https://github.com/tutkli/ngx-breakpoint-observer/compare/v3.0.0...v4.0.0
[3.0.0]: https://github.com/tutkli/ngx-breakpoint-observer/compare/v2.0.0...v3.0.0
[2.0.0]: https://github.com/tutkli/ngx-breakpoint-observer/releases/tag/v2.0.0
