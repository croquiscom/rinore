/**
 * Runs `fn` while dropping the deprecation warning with the given code.
 * ts-node is no longer maintained and calls the deprecated fs.Stats constructor (DEP0180)
 * when it creates its ESM resolver. Only warnings emitted during `fn` are dropped.
 * @template T
 * @param {string} code deprecation code such as 'DEP0180'
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 */
export async function withoutDeprecation(code, fn) {
    const emitWarning = process.emitWarning;
    process.emitWarning = (warning, ...args) => {
        const options = args[0];
        const warning_code = typeof options === 'object' && options !== null ? options.code : args[1];
        if (warning_code === code) {
            return;
        }
        return emitWarning.call(process, warning, ...args);
    };
    try {
        return await fn();
    }
    finally {
        process.emitWarning = emitWarning;
    }
}
