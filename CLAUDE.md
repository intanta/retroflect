# Retroflect

## Dependencies

- After any change to `package-lock.json`, run `npm run lockfile:check`. npm on macOS can drop entries that Linux needs (the `@emnapi/*` peers), which breaks `npm ci` in CI and on Vercel. How to fix it: README → "Updating dependencies".
- Dependencies are pinned to exact versions (`.npmrc` has `save-exact=true`), and `npm run audit:check` must pass. Accepted risks go in `audit-allowlist.json`, each with a reason and an expiry date.
