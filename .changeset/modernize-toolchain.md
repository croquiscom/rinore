---
'rinore': minor
---

Update dependencies and drop `bluebird` in favor of the built-in `Promise`. The internal `lib/context.cjs` is now an ES module (`lib/context.js`).

TypeScript mode no longer requires ts-node. Without ts-node, or with the new `--no-type-check` option (`typeCheck: false`), Rinore strips types with Node.js `module.stripTypeScriptTypes` (Node.js 22.13 or later) and runs the code as JavaScript without type checking.

To keep type checking in projects on TypeScript 7, which does not ship the JavaScript API that ts-node needs, Rinore loads `@typescript/typescript6` (an optional peer dependency) for ts-node when the project's `typescript` is 7 or later.
