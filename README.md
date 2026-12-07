# Welcome to React Router!

A modern, production-ready template for building full-stack React applications using React Router.

## Features

- 🚀 Server-side rendering
- ⚡️ Hot Module Replacement (HMR)
- 📦 Asset bundling and optimization
- 🔄 Data loading and mutations
- 🔒 TypeScript by default
- 🎉 TailwindCSS for styling
- 📖 [React Router docs](https://reactrouter.com/)

## Getting Started

### Installation

Install the dependencies:

```bash
npm install
```

### Development

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:3000`.

## Updating dependencies

Dependencies are pinned to exact versions, and CI runs `npm ci` on Linux, so `package-lock.json` must work on Linux, not only on your machine.

**After any local lockfile change** (`npm install <pkg>`, `npm update`, …), run:

```bash
npm run lockfile:check
```

npm on macOS sometimes drops lockfile entries for packages that are only needed on other platforms. Known case: the top-level `@emnapi/core`, `@emnapi/runtime` and `@emnapi/wasi-threads` entries (peers of `@napi-rs/wasm-runtime`, which Tailwind's wasm build pulls in). `npm ci` still passes on macOS, but CI and Vercel fail at the install step without a clear reason. This has happened twice (commits `87e20f8` and `559bf06`).

If the check fails:

1. Copy the missing `node_modules/...` entries back into `package-lock.json` from the lockfile on `main`, or from a Dependabot PR that changed the same packages. Also copy their own dependencies that are missing (for `@emnapi/core`, that is `@emnapi/wasi-threads`).
2. Run `npm run lockfile:check` and `npm ci` again.
3. Check that `git diff package-lock.json` only adds those entries.

The same check runs in CI before `npm ci`.

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fremix-run%2Freact-router-templates%2Ftree%2Fmain%2Fvercel&project-name=my-react-router-app&repository-name=my-react-router-app)

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

---

Built with ❤️ using React Router.
