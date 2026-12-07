// Fails when package-lock.json is missing a package that some locked package needs as a
// required peer dependency.
//
// Why: npm on macOS sometimes drops entries for packages that are only needed on other
// platforms. Known case: the top-level @emnapi/core, @emnapi/runtime and
// @emnapi/wasi-threads, peers of @napi-rs/wasm-runtime (pulled in by Tailwind's wasm
// build). The lockfile still installs on macOS, but `npm ci` on Linux (CI, Vercel)
// fails with an unclear error. See README → "Updating dependencies".
//
// Usage: node scripts/check-lockfile.mjs
import { readFileSync } from 'node:fs'

const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'))
const packages = lock.packages ?? {}

// Resolve `name` the way Node does from the package at `location`: look in its own
// node_modules, then in each parent's, up to the root.
function resolves(location, name) {
	let dir = location
	while (true) {
		const candidate = dir ? `${dir}/node_modules/${name}` : `node_modules/${name}`
		if (packages[candidate]) return true
		if (!dir) return false
		const index = dir.lastIndexOf('/node_modules/')
		dir = index === -1 ? '' : dir.slice(0, index)
	}
}

const missing = []
for (const [location, entry] of Object.entries(packages)) {
	if (!location) continue // the root project
	for (const name of Object.keys(entry.peerDependencies ?? {})) {
		if (entry.peerDependenciesMeta?.[name]?.optional) continue
		if (!resolves(location, name)) missing.push(`${name} (peer of ${location.replace(/^.*node_modules\//, '')})`)
	}
}

if (missing.length > 0) {
	console.error('package-lock.json is missing required peer dependencies:')
	for (const item of missing) console.error(`  - ${item}`)
	console.error(
		'\nnpm on macOS probably dropped them while updating the lockfile. Restore the missing entries' +
			'\nfrom the lockfile on main (or from a Dependabot PR). See README → "Updating dependencies".',
	)
	process.exit(1)
}

console.log('package-lock.json has every required peer dependency.')
