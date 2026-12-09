import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
const TYPESCRIPT6_PACKAGE = '@typescript/typescript6';
/**
 * @param {NodeJS.Require} require_from
 * @param {string} name
 * @returns {string | undefined}
 */
function resolvePackageJson(require_from, name) {
    try {
        return require_from.resolve(`${name}/package.json`);
    }
    catch {
        return undefined;
    }
}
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
export function resolveTsCompiler(cwd = process.cwd(), fallback_dirs = [cwd, import.meta.dirname]) {
    const require_from_cwd = createRequire(path.join(cwd, 'noop.js'));
    const package_json_path = resolvePackageJson(require_from_cwd, 'typescript');
    if (!package_json_path) {
        return {};
    }
    const { version } = JSON.parse(fs.readFileSync(package_json_path, 'utf8'));
    if (Number.parseInt(String(version).split('.')[0], 10) < 7) {
        return {};
    }
    for (const dir of fallback_dirs) {
        const require_from = createRequire(path.join(dir, 'noop.js'));
        const fallback_package_json_path = resolvePackageJson(require_from, TYPESCRIPT6_PACKAGE);
        if (fallback_package_json_path) {
            return { compiler: require_from.resolve(TYPESCRIPT6_PACKAGE) };
        }
    }
    return {
        warning: `TypeScript ${version} does not provide the API that ts-node needs. Install ${TYPESCRIPT6_PACKAGE} to check types.`,
    };
}
