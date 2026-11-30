# Contributing

Use a supported Node.js version (see `.nvmrc`) and npm 11.17.0 or later. CI uses npm 11.17.0 on Node.js 22, 24, and 26.

```sh
npm install --global npm@11.17.0 --ignore-scripts
npm ci
npm run lint
npm test
npm run typecheck
```

The repository's `.npmrc` disables lifecycle scripts, saves new dependencies with exact versions, and sets a seven-day minimum release age for dependency resolution. Existing dependency ranges are preserved.

For an intentional check of a newly published package, exempt that package from the age policy for that command only:

```sh
npm install --no-save --package-lock=false --min-release-age-exclude=@munierujp/eslint-config-typescript @munierujp/eslint-config-typescript@VERSION
```

Run this in a separate consumer project, using the actual version to verify. If that project uses a different npm version, first check that it supports `min-release-age`. Dependencies of the exempt package still follow the age policy. Keep the exception limited to the verification; normal installs should retain the age policy.

## Releasing

Update `package.json` and `package-lock.json` together, merge the version change, and use the same commit for the release tag and npm package. Prepare GitHub release notes describing breaking changes and migration steps.

After checking the release contents with `npm pack --dry-run`, publish with:

```sh
npm run release
```

This explicitly runs lint, tests, and type checking before publishing. A failed check stops publication. Use this command instead of relying on `prepublishOnly`, which is skipped by `ignore-scripts=true`.

To check the release command without publishing:

```sh
npm run release -- --dry-run
```

Use an unpublished version for this check; npm validates version and tag rules during a dry run too.

After publication, verify the published package in a separate project and publish the GitHub Release for the same tag.
