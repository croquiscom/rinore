---
'rinore': minor
---

Update dependencies and drop `bluebird` in favor of the built-in `Promise`. The internal `lib/context.cjs` is now an ES module (`lib/context.js`).

Support projects on TypeScript 7 in TypeScript mode: TypeScript 7 does not ship the JavaScript API that ts-node needs, so when the project's `typescript` is 7 or later, Rinore loads `@typescript/typescript6` (an optional peer dependency) for ts-node instead.
