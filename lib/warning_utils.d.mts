/**
 * Runs `fn` while dropping the deprecation warning with the given code.
 * ts-node is no longer maintained and calls the deprecated fs.Stats constructor (DEP0180)
 * when it creates its ESM resolver. Only warnings emitted during `fn` are dropped.
 * @template T
 * @param {string} code deprecation code such as 'DEP0180'
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 */
export function withoutDeprecation<T>(code: string, fn: () => Promise<T>): Promise<T>;
