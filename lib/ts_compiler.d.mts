/**
 * Decides which compiler ts-node should load.
 *
 * TypeScript 7 no longer ships the JavaScript API that ts-node depends on.
 * When the project's `typescript` is 7 or later, fall back to `@typescript/typescript6`,
 * which provides the TypeScript 6 API under another package name.
 *
 * @param {string} [cwd] project directory to resolve `typescript` from
 * @param {string[]} [fallback_dirs] directories to resolve `@typescript/typescript6` from (default: the project and rinore)
 * @returns {{ compiler?: string; warning?: string }}
 *   `compiler` is the path to pass to ts-node's `compiler` option (undefined: use ts-node's default).
 *   `warning` is set when TypeScript 7 is found but there is no fallback (types are stripped without checking).
 */
export function resolveTsCompiler(cwd?: string, fallback_dirs?: string[]): {
    compiler?: string;
    warning?: string;
};
