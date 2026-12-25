---
name: release
description: Prepare and ship a release of ngx-breakpoint-observer - write the changelog from the commits since the last tag, bump the version, and push the tag that publishes to npm. Use when asked to release, publish, cut a version, or update the changelog.
argument-hint: '[changelog | major | minor | patch | x.y.z]'
---

# Release

Pushing a `v*` tag runs `.github/workflows/release.yml`, which publishes to npm through trusted publishing and creates the GitHub release. A published npm version can never be replaced, so everything is checked before the tag.

With the argument `changelog`, do only step 2 and stop.

## 1. Check the starting point

- The current branch is `master`, the working tree is clean, and `git fetch origin --tags` shows it level with `origin/master`. Otherwise stop and report it.
- Find the last release: `git describe --tags --abbrev=0 --match "v*"`.

## 2. Update the changelog

- Read `git log <last tag>..HEAD` and the diff of `libs/ngx-breakpoint-observer`. Use the diff as the source of truth, as commit messages may omit or misname changes.
- Edit the `## [Unreleased]` section of `CHANGELOG.md`, keeping entries that are already right. Use only the headings that apply, in this order: Breaking changes, Added, Changed, Deprecated, Removed, Fixed, Security.
- Write each entry in English for someone who uses the library: what changes for them, and what to do about it if it breaks. Leave out the demo, CI, tooling and refactors.

## 3. Choose the version

- Breaking changes, including a higher minimum Angular version or a removed export: major. New API: minor. Anything else: patch.
- If the argument asks for a smaller bump than the changes need, say so and ask.

## 4. Prepare the release commit

1. Set `version` in `libs/ngx-breakpoint-observer/package.json`. The root `package.json` stays at `0.0.0`.
2. In `CHANGELOG.md`, rename `## [Unreleased]` to `## [x.y.z] - YYYY-MM-DD`, add an empty `## [Unreleased]` above it, and update the links at the end of the file.
3. Check that `README.md` and `apps/demo/src/app/components/usage.ts` match the public API.
4. Run `pnpm install --frozen-lockfile`, `pnpm run format:check`, `pnpm run lint`, `pnpm run test`, `pnpm run build` and `node tools/release-notes.js vx.y.z`. Fix any failure before going on.
5. Run `npm pack --dry-run ./dist/ngx-breakpoint-observer` and check the version and the file list.

## 5. Ask for confirmation

Show the version, the release notes and the file list. Wait for an explicit yes to commit, push and tag. Approval of the changelog alone is not a yes.

## 6. Ship

1. Commit as `chore: release vx.y.z` and push `master`.
2. Wait for the CI run of that commit to pass. If it fails, stop: do not tag.
3. Create the annotated tag `vx.y.z` on that commit and push only that tag.
4. Follow the Release run. If the `npm` environment requires a review, tell the user it is waiting for their approval; never approve it for them.
5. Confirm with `npm view ngx-breakpoint-observer@x.y.z version dist.attestations` and give the user the links to npm and the GitHub release.

## If the release fails

- Before the publish job succeeded: fix the cause on `master`, and ask before deleting and recreating the tag.
- After it succeeded: the version is taken. Rerun only the failed jobs, or release a new patch.
- Never publish from a local machine and never add an npm token to the repository.
