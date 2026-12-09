# rinore

## 3.0.0

### Major Changes

- 8d3de91: TypeScript mode no longer requires ts-node, and runs in projects on TypeScript 7.
  
  - Without ts-node, or with the new `--no-type-check` option (`typeCheck: false`), Rinore strips types with Node.js `module.stripTypeScriptTypes` (Node.js 22.13 or later) and runs the code as JavaScript without type checking. Only erasable syntax is supported then (no `enum`, for example). Previously TypeScript mode failed without ts-node.
  - Type checking with ts-node stays the default when ts-node is installed. TypeScript 7 does not ship the JavaScript API that ts-node needs, so when the project's `typescript` is 7 or later, Rinore loads `@typescript/typescript6` (a new optional peer dependency) for ts-node.
  
  Breaking changes:
  
  - Requires Node.js 22.13 or later (`engines.node`). Node.js 20 reached end of life, and 22.13 is the first version with `module.stripTypeScriptTypes`.
  - The internal module `lib/context.cjs` is now an ES module, `lib/context.js`. Import `context` from `rinore` instead of the internal file.
  
  Other changes: update dependencies, drop `bluebird` in favor of the built-in `Promise`, and hide the `fs.Stats` deprecation warning (DEP0180) that ts-node prints at startup.

## 2.5.1

### Patch Changes

- 44e8f3b: fix reloading a local directory module without ts-node

## 2.5.0

### Minor Changes

- dc57dc7: update dependencies

## 2.4.0

### Minor Changes

- 114478e: Fix failed to reload a file that uses ESM modules

## 2.3.0

### Minor Changes

- d862d07: Adopt changesets

## 2.2.0

### Minor Changes

- 6cbbfe2: can require directory without barrel file

## 2.1.0

### Minor Changes

- a347f47: can require TypeScript files with tsx

## 2.0.0

### Major Changes

- 6d046d3: convert project to ESM
