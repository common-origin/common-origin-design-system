---
title: Versions and upgrading
description: What a new version can change, how deprecations work and where the migration guides are. Read it before upgrading the system.
section: Get started
order: 5
covers:
  - RELEASE.md
---

## What a version number means

The system follows [semantic versioning](https://semver.org/):

- **Patch:** fixes and docs.
- **Minor:** new components, props or tokens. Existing code keeps working.
- **Major:** something was removed or renamed, or an older browser is no longer supported. Each has a migration guide.

A component can look slightly different after any upgrade, for example when a colour's contrast is corrected. The [release notes](https://github.com/common-origin/common-origin-design-system/releases) say what changed.

## Deprecations

A prop or token is deprecated before it's removed, and removed only in a major version.

- **Props:** your editor strikes them through, and says what to use instead.
- **Tokens:** `TOKENS.md` names the replacement, and the [ESLint plugin](agents.md) reports them.

## Upgrade

1. Fix what's deprecated on the version you have.
2. Read the migration guide, if the major version changes.
3. Install the new version, then run your type check and lint.
4. Look at your main screens, in each theme and density you use.
5. Upgrade the ESLint plugin and the MCP server too, if you use them. They have version numbers of their own.

## Migration guides

- [3.x to 4.0](../../MIGRATION-V4.md)
- [2.x to 3.0](../../MIGRATION-V3.md)
- [1.x to 2.0](../../MIGRATION-V2.md)
