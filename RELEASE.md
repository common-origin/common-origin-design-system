# Releasing

This is the one release document for `@common-origin/design-system`, and for `@common-origin/eslint-plugin` and `@common-origin/mcp`, which are each released on their own ([the ESLint plugin](#the-eslint-plugin), [the MCP server](#the-mcp-server)). Commit message conventions are in [CONTRIBUTING.md](CONTRIBUTING.md#commit-message-convention).

## Quick reference

`main` is protected, so every release is a version-bump PR followed by a tag:

```bash
git switch main && git pull
npm run release:create patch   # or minor / major / X.Y.Z: opens the version-bump PR, including the CHANGELOG.md entry
# wait for CI, run /code-review and address every finding, merge the PR
git switch main && git pull
npm run release:tag            # tags main as vX.Y.Z and pushes the tag, which publishes to npm
```

Both commands run `scripts/release.sh`.

## Steps

### 1. Choose the version

Follow [Semantic Versioning](https://semver.org/) and principle P7 (stable contracts):

- **Major:** breaking changes, such as removing or renaming a component, prop, export or token
- **Minor:** new components, props or tokens, backwards compatible
- **Patch:** bug fixes, docs, CI and dependency updates

### 2. Open the version-bump PR

```bash
git switch main && git pull
npm run release:create minor
```

The script checks that you're on a clean, up-to-date `main`, previews the new version and lists the commits since the last tag, then asks for confirmation. It creates `chore/release-X.Y.Z`, runs `npm version` (whose `version` script adds and stages the `CHANGELOG.md` entry), commits, pushes and opens the PR.

### 3. Merge the PR

Wait for CI (typecheck, lint, tests, and the package build with `verify:package`), run `/code-review` on the PR and address every finding, and merge.

### 4. Tag and publish

```bash
git switch main && git pull
npm run release:tag
```

The script checks that `main` is clean and up to date, that `vX.Y.Z` doesn't exist yet and that `CHANGELOG.md` has the entry, asks for confirmation, then pushes the tag. Publishing can't be undone.

The tag triggers `.github/workflows/publish.yml`, which:

1. checks that the tag equals `v` plus the `package.json` version, and stops otherwise
2. installs dependencies, runs tests and type checking, and builds the package
3. publishes to npm; `prepublishOnly` runs `build:tokens`, `build:package` and `verify:package` first

### 5. Verify

- The **📦 Publish Package** run is green: https://github.com/common-origin/common-origin-design-system/actions/workflows/publish.yml
- `npm view @common-origin/design-system version` shows the new version (the registry can take a few minutes)

## Authentication: npm Trusted Publishing

The publish workflow uses no npm token. npm trusts `.github/workflows/publish.yml` in this repository and authenticates each run with a short-lived GitHub OIDC token, and provenance attestations are generated automatically.

- Configured on npmjs.com: `@common-origin/design-system` → Settings → Trusted Publisher → GitHub Actions (`common-origin` / `common-origin-design-system` / `publish.yml`).
- The workflow needs `permissions: id-token: write` and npm 11.5.1 or later (it upgrades npm itself).
- Renaming `publish.yml` breaks publishing until the trusted publisher is re-created on npmjs.com (connections can't be edited).

## The ESLint plugin

`@common-origin/eslint-plugin` lives in `packages/eslint-plugin/` and has its own version and changelog ([decision 0066](docs/foundation/decisions/0066-agent-ready-system.md)). Its token data (`packages/eslint-plugin/lib/tokens.json`) is generated from this repository's tokens by `npm run build:tokens` (or `npm run build:eslint-plugin` alone), and a test fails when it's stale, so release it after the design system release whose tokens it carries.

1. **Version-bump PR.** On a branch from `main`, set the version in `packages/eslint-plugin/package.json` (semver: a new rule or a stricter one is a minor while it's 0.x, and a major from 1.0) and add its entry to `packages/eslint-plugin/CHANGELOG.md`. Review and merge it like any PR.
2. **Tag.** On an up-to-date `main`, after confirming the version and SHA:
   ```bash
   git tag eslint-plugin-vX.Y.Z && git push origin eslint-plugin-vX.Y.Z
   ```
   The tag triggers `.github/workflows/publish-eslint-plugin.yml`, which checks the tag equals `eslint-plugin-v` plus the package version, runs the plugin's tests and publishes it. Publishing can't be undone.
3. **Verify.** The **📦 Publish ESLint plugin** run is green, and `npm view @common-origin/eslint-plugin version` shows the new version.

**The first release is published by hand.** npm sets up Trusted Publishing in a package's settings, so the package has to exist first. The owner publishes 0.1.0 from a logged-in npm session (`cd packages/eslint-plugin && npm publish --access public`), then adds the trusted publisher on npmjs.com: `@common-origin/eslint-plugin` → Settings → Trusted Publisher → GitHub Actions (`common-origin` / `common-origin-design-system` / `publish-eslint-plugin.yml`). Every later release goes through the tag.

## The MCP server

`@common-origin/mcp` lives in `packages/mcp/` and has its own version and changelog ([decision 0067](docs/foundation/decisions/0067-mcp-server.md)). It holds no data: it reads the generated files of the design system a product has installed, so it doesn't need releasing when the components or tokens change. Release it when the server itself changes. It needs the design system at 4.0 or later, so its first release follows 4.0.

1. **Version-bump PR.** On a branch from `main`, set the version in `packages/mcp/package.json` (semver: a new tool, resource or prompt is a minor while it's 0.x; removing or renaming one is a major from 1.0) and add its entry to `packages/mcp/CHANGELOG.md`. Review and merge it like any PR.
2. **Tag.** On `main`:
   ```bash
   git tag mcp-vX.Y.Z && git push origin mcp-vX.Y.Z
   ```
   The tag triggers `.github/workflows/publish-mcp.yml`, which checks the tag equals `mcp-v` plus the package version, runs the server's tests and publishes it. Publishing can't be undone.
3. **Verify.** The **📦 Publish MCP server** run is green, `npm view @common-origin/mcp version` shows the new version, and in a product on 4.0 or later, `npx -y @common-origin/mcp` starts under the MCP Inspector.

**The first release is published by hand,** as the ESLint plugin's was: the owner publishes 0.1.0 from a logged-in npm session (`cd packages/mcp && npm publish --access public`), then adds the trusted publisher on npmjs.com: `@common-origin/mcp` → Settings → Trusted Publisher → GitHub Actions (`common-origin` / `common-origin-design-system` / `publish-mcp.yml`).

## Changelog

`CHANGELOG.md` is updated in the version-bump PR, before the tag exists: `npm version` runs the `version` script (`auto-changelog -p`), which adds an entry for the new version with today's date (UTC). The changelog is reviewed with the bump and ships with the release. The docs site's `/releases` page reads this file.

The template is `scripts/changelog-template.hbs` (auto-changelog's compact template, changed to print the date for the not-yet-tagged release), configured in `.auto-changelog`.

**Release notes.** auto-changelog rebuilds `CHANGELOG.md` from git history every release, so hand-written text in it would be lost. For a release that needs more than its PR titles, such as behaviour changes consumers should know about, write `docs/release-notes/vX.Y.Z.md` in the version-bump PR and run `npx auto-changelog -p` again. `scripts/changelog-handlebars.cjs` includes the file at the top of that version's entry, and keeps it there in every later rebuild.

There is no post-release changelog workflow: a PR opened by the workflow's `GITHUB_TOKEN` can't trigger the required CI checks, so it could never merge unattended.

## Troubleshooting

### Publish failed after the tag was pushed

First check whether npm accepted the version anyway: a run can fail or be cancelled after the publish step succeeded, and a new version can take a few minutes to appear in the registry. Check a few times over at least 10 minutes before concluding it wasn't published.

```bash
npm view @common-origin/design-system@X.Y.Z version
npm view @common-origin/design-system versions --json   # the full list, as a second check
```

- **It prints `X.Y.Z`:** the version is published and immutable. Don't move the tag. Fix any follow-up problem in a new patch release.
- **It still prints nothing (or `E404`) after waiting:** nothing was published. Fix the cause on `main` through a PR, then move the tag to the fixed commit:

```bash
git push origin :refs/tags/vX.Y.Z   # delete the remote tag
git tag -f vX.Y.Z <fixed-commit>
git push origin vX.Y.Z
```

Re-running the old workflow run won't pick up fixes, because it uses the workflow file at the tagged commit.

### Changelog is missing a release

Regenerate the whole file from tags on a branch and open a PR:

```bash
npx auto-changelog -o CHANGELOG.md
```

### Wrong version published

```bash
npm deprecate @common-origin/design-system@X.Y.Z "Accidental publish, use <next version> instead"
```

Then release the correct version with the normal flow.

### Manual publishing (fallback)

If automated publishing can't be fixed, a maintainer can publish interactively from a logged-in npm session (`npm login`, answering the two-factor challenge). This works even when the package's **Publishing access** is "Require two-factor authentication and disallow tokens"; that setting only blocks publishing with an npm token.

```bash
npm run build:tokens
npm run build:package
npm publish --access public   # prepublishOnly runs the full verify:package first
```

Manual publishes don't get provenance attestations.

## Useful commands

```bash
npm view @common-origin/design-system version            # published version
git tag -l                                               # all tags
git log $(git describe --tags --abbrev=0)..HEAD --oneline # commits since the last tag
```
