import { stripTypeScriptTypes } from 'node:module';
import os from 'node:os';
import repl from 'node:repl';
import vm from 'node:vm';
import { diffLines } from 'diff';
import * as rinore_context from './context.js';
import { setupHistory } from './history.js';
import { start as startJavascript } from './javascript.js';
import { resolveTsCompiler } from './ts_compiler.mjs';
import { getMajorNodeVersion } from './utils.js';
const nodeModules = [
    'assert',
    'buffer',
    'child_process',
    'cluster',
    'dgram',
    'dns',
    'domain',
    'events',
    'fs',
    'http',
    'https',
    'net',
    'os',
    'path',
    'punycode',
    'querystring',
    'readline',
    'repl',
    'stream',
    'string_decoder',
    'tls',
    'tty',
    'url',
    'util',
    'v8',
    'vm',
    'zlib',
];
let register;
const { compiler, warning: compiler_warning } = resolveTsCompiler();
if (process.env.RINORE_UNIT_TEST !== 'true') {
    try {
        register = (await import('ts-node')).register({ compiler });
    }
    catch {
        /* ignore */
    }
}
else {
    register = (await import('ts-node')).create({ compiler });
}
function createTsEval(accumulatedCode) {
    return function tsEval(cmd, context, filename, callback) {
        const isReplComplete = filename === 'repl_complete';
        let assignToKeyword = '';
        let assignTo = '';
        let assignToType = 'any';
        if (!isReplComplete && /^\s*(const|let)\s+([a-zA-Z_$][0-9a-zA-Z_$]*)\s*=\s*await\s+(.*)/.test(cmd)) {
            assignToKeyword = RegExp.$1;
            assignTo = RegExp.$2;
            // execute the cmd without assignment
            cmd = `${RegExp.$3}\n`;
        }
        let jsCode;
        try {
            jsCode = register.compile(accumulatedCode.input + cmd, '[eval].cts');
        }
        catch (error) {
            callback(error);
            return;
        }
        if (assignTo) {
            // get type of resolved result
            const input = `${accumulatedCode.input}const __rinore = ${cmd}__rinore`;
            const typeInfo = register.getTypeInfo(input, '[eval].cts', input.length);
            if (/Promise<(.*)>/.test(typeInfo.name)) {
                assignToType = RegExp.$1;
            }
        }
        try {
            const changes = diffLines(accumulatedCode.output, jsCode);
            const result = changes.reduce((r, change) => {
                return change.added ? vm.runInContext(change.value, context, { filename }) : r;
            }, undefined);
            Promise.resolve()
                .then(() => result)
                .then((resolvedResult) => {
                if (!isReplComplete) {
                    accumulatedCode.input += cmd;
                    accumulatedCode.output = jsCode;
                }
                if (assignTo) {
                    // make the type of assignTo to Type, not Promise<Type>
                    accumulatedCode.input += `declare ${assignToKeyword} ${assignTo}: ${assignToType}\n`;
                    context[assignTo] = resolvedResult;
                    // original result of 'const v = xxx' is undefined, not xxx
                    callback(null, undefined);
                }
                else {
                    callback(null, resolvedResult);
                }
            })
                .catch((error) => {
                callback(error);
            });
        }
        catch (error) {
            callback(error);
        }
    };
}
function replaceCompleter(replServer, accumulatedCode) {
    const originalCompleter = replServer.completer;
    replServer.completer = (line, callback) => {
        const hasExtraChars = /(?:\(|\s)/.test(line);
        line = line.replace(/\(\s*$/, '').trim();
        originalCompleter(line, (error, result) => {
            if (error || !result[0]) {
                // something wrong
                callback(error, result);
                return;
            }
            if (!result[0].some((item) => item === result[1])) {
                // not completed yet
                callback(error, result);
                return;
            }
            if (!(result[0].length === 1 || hasExtraChars)) {
                // must have only one complete result or extra chars at the end
                callback(error, result);
                return;
            }
            const input = `${accumulatedCode.input}${result[1]}`;
            const typeInfo = register.getTypeInfo(input, '[eval].ts', input.length);
            if (/^(?:function\s*|const [^:]*:\s*|let [^:]*:\s*|var [^:]*:\s*)[^(]*\(\s*([^)]*)\)/m.exec(typeInfo.name)) {
                replServer.output.write(os.EOL);
                replServer.output.write(`${result[1]}(\u001b[35m${RegExp.$1}\u001b[39m)\r\n`);
                callback(error, [[result[1]], result[1]]);
            }
            else {
                replServer.eval(result[1], replServer.context, 'repl_complete', (_e, object) => {
                    if (typeof object === 'function') {
                        const argsMatch = object.toString().match(/^function\s*[^(]*\(\s*([^)]*)\)/m) ??
                            object.toString().match(/^[^(]*\(\s*([^)]*)\)/m);
                        replServer.output.write(os.EOL);
                        replServer.output.write(`${result[1]}(\u001b[35m${argsMatch[1]}\u001b[39m)\r\n`);
                        replServer._refreshLine();
                    }
                    callback(error, [[result[1]], result[1]]);
                });
            }
        });
    };
}
function setupAccumulatedCodeInput(accumulatedCode) {
    const imported = [];
    for (const nodeModule of nodeModules) {
        accumulatedCode.input += `import ${nodeModule} from '${nodeModule}'\n`;
    }
    for (const rinoreModule of rinore_context.modules) {
        try {
            const importExpr = `import _test from '${rinoreModule.module}'\n`;
            register.compile(accumulatedCode.input + importExpr, '[eval].ts');
        }
        catch {
            // if import statement fails, skip to declare
            continue;
        }
        if (rinoreModule.name === '*') {
            imported.push(...rinoreModule.members);
            accumulatedCode.input += `import {${rinoreModule.members.join(',')}} from '${rinoreModule.module}'\n`;
        }
        else {
            imported.push(rinoreModule.name);
            accumulatedCode.input += `import ${rinoreModule.name} from '${rinoreModule.module}'\n`;
        }
    }
    for (const key in rinore_context.context) {
        if (Object.hasOwn(rinore_context.context, key)) {
            if (imported.indexOf(key) < 0) {
                accumulatedCode.input += `declare var ${key}: any;\n`;
            }
        }
    }
    // hack: import makes that first const statement returns {} instead of undefined
    accumulatedCode.input += 'void 0\n';
}
function stripTypes(cmd) {
    // like the Node.js REPL, try an object literal before a block
    if (/^\s*{/.test(cmd) && /}\s*$/.test(cmd)) {
        try {
            return stripTypeScriptTypes(`(${cmd})`);
        }
        catch {
            // not an object literal
        }
    }
    return stripTypeScriptTypes(cmd);
}
/**
 * Whether stripping failed only because the input is not complete yet (so the REPL should wait for more lines).
 */
function isIncompleteInput(cmd, error) {
    if (/\beof\b|Unterminated template/i.test(error?.message)) {
        return true;
    }
    try {
        new vm.Script(cmd);
    }
    catch (js_error) {
        return /Unexpected end of input|Unterminated template/.test(js_error?.message);
    }
    return false;
}
/**
 * Runs TypeScript by stripping types and evaluating the result as JavaScript. No type checking.
 */
function startTypeStripping(rinoreOptions, notice) {
    if (typeof stripTypeScriptTypes !== 'function') {
        throw new Error(notice ?? 'TypeScript mode needs Node.js 22.13 or later (to strip types) or ts-node (to check types).');
    }
    if (notice) {
        (rinoreOptions.output ?? process.stdout).write(`${notice}\n`);
    }
    const replServer = startJavascript({
        ...rinoreOptions,
        historyFile: rinoreOptions.historyFile || '.rinore_history_ts',
    });
    const javascriptEval = replServer.eval;
    const typeScriptEval = (cmd, context, filename, callback) => {
        let code;
        try {
            code = stripTypes(cmd);
        }
        catch (error) {
            if (isIncompleteInput(cmd, error)) {
                // incomplete input: let the REPL wait for more lines
                callback(new repl.Recoverable(error), undefined);
            }
            else {
                // show only the message, like other syntax errors in the REPL
                const syntax_error = new SyntaxError(error?.message ?? String(error));
                syntax_error.stack = `SyntaxError: ${syntax_error.message}`;
                callback(syntax_error, undefined);
            }
            return;
        }
        javascriptEval.call(replServer, code, context, filename, callback);
    };
    Object.assign(replServer, { eval: typeScriptEval });
    replServer.defineCommand('type', {
        help: 'Check the type of a TypeScript identifier (needs type checking)',
        action: () => {
            replServer.output.write('Type information is not available without type checking.\n');
            replServer.displayPrompt();
        },
    });
    return replServer;
}
export const start = (rinoreOptions) => {
    if (rinoreOptions.typeCheck === false) {
        return startTypeStripping(rinoreOptions);
    }
    if (!register) {
        const reason = compiler_warning ?? 'ts-node is not installed.';
        return startTypeStripping(rinoreOptions, `${reason} Type checking is disabled.`);
    }
    const accumulatedCode = {
        input: '',
        output: '"use strict";\n',
    };
    const options = {
        eval: createTsEval(accumulatedCode),
        historySize: 1000,
        input: rinoreOptions.input,
        output: rinoreOptions.output,
        prompt: rinoreOptions.prompt || 'rinore> ',
        terminal: rinoreOptions.terminal,
    };
    const replServer = repl.start(options);
    replServer.defineCommand('type', {
        help: 'Check the type of a TypeScript identifier',
        action: (identifier) => {
            if (!identifier) {
                replServer.displayPrompt();
                return;
            }
            const input = `${accumulatedCode.input}${identifier}`;
            const typeInfo = register.getTypeInfo(input, '[eval].ts', input.length);
            if (typeInfo.name) {
                replServer.outputStream.write(`${typeInfo.name}\n`);
            }
            if (typeInfo.comment) {
                replServer.outputStream.write(`${typeInfo.comment}\n`);
            }
            replServer.displayPrompt();
        },
    });
    setupHistory(replServer, rinoreOptions.historyFile || '.rinore_history_ts', 1000);
    rinore_context.setupContext(replServer);
    if (getMajorNodeVersion() >= 12) {
        //
    }
    else {
        replaceCompleter(replServer, accumulatedCode);
    }
    setupAccumulatedCodeInput(accumulatedCode);
    vm.runInContext('exports = module.exports', replServer.context);
    return replServer;
};
