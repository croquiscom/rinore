import os from 'node:os';
import type nodeRepl from 'node:repl';
import * as rinore_context from './context.js';
import { setupHistory } from './history.js';
import type { RinoreOptions } from './types.js';
import { getMajorNodeVersion } from './utils.js';

type ReplServer = nodeRepl.REPLServer & { original_eval: nodeRepl.REPLEval };

let repl: { start: (options?: string | nodeRepl.ReplOptions) => nodeRepl.REPLServer };
try {
  // @ts-expect-error no type definitions
  repl = await import('coffeescript/repl.js');
  // @ts-expect-error no type definitions
  await import('coffeescript/register.js');
} catch {
  /* ignore */
}

function replaceEval(replServer: nodeRepl.REPLServer): ReplServer {
  const new_server = Object.assign(replServer, { original_eval: replServer.eval });
  const custom_eval: nodeRepl.REPLEval = (
    cmd: string,
    context: Record<string, any>,
    filename: string,
    callback: (error?: any, result?: any) => void,
  ) => {
    let assignTo = '';
    if (/^\s*([a-zA-Z_$][0-9a-zA-Z_$]*)\s=/.test(cmd)) {
      assignTo = RegExp.$1;
    }
    new_server.original_eval(cmd, context, filename, (error?: any, result?: any) => {
      if (error) {
        callback(error);
        return;
      }
      // wait for the result if it is a promise
      Promise.resolve(result).then(
        (value) => {
          if (assignTo) {
            context[assignTo] = value;
          }
          callback(null, value);
        },
        (rejected) => {
          callback(rejected);
        },
      );
    });
  };

  return Object.assign(new_server, { eval: custom_eval });
}

function replaceCompleter(replServer: any) {
  const originalCompleter = replServer.completer;
  replServer.completer = (line: string, callback: (error?: any, result?: any) => void) => {
    const hasExtraChars = /(?:\(|\s)/.test(line);
    line = line.replace(/\(\s*$/, '').trim();
    originalCompleter(line, (error?: any, result?: any) => {
      if (error || !result[0]) {
        // something wrong
        callback(error, result);
        return;
      }
      if (!result[0].some((item: any) => item === result[1])) {
        // not completed yet
        callback(error, result);
        return;
      }
      if (!(result[0].length === 1 || hasExtraChars)) {
        // must have only one complete result or extra chars at the end
        callback(error, result);
        return;
      }
      replServer.eval(result[1], replServer.context, 'repl', (_e?: any, object?: any) => {
        if (typeof object === 'function') {
          const argsMatch =
            object.toString().match(/^function\s*[^(]*\(\s*([^)]*)\)/m) ??
            object.toString().match(/^[^(]*\(\s*([^)]*)\)/m);
          replServer.output.write(os.EOL);
          replServer.output.write(`${result[1]} \u001b[35m${argsMatch[1]}\u001b[39m\r\n`);
          replServer._refreshLine();
        }
        callback(error, [[result[1]], result[1]]);
      });
    });
  };
}

export const start = (rinoreOptions: RinoreOptions): ReplServer => {
  if (!repl) {
    throw new Error('Please install coffeescript module');
  }
  const options: Record<string, any> = {
    historyFile: null,
    input: rinoreOptions.input,
    output: rinoreOptions.output,
    prompt: rinoreOptions.prompt || 'rinore> ',
    terminal: rinoreOptions.terminal,
  };
  const replServer = repl.start(options);
  setupHistory(replServer, rinoreOptions.historyFile || '.rinore_history_cs', 1000);
  rinore_context.setupContext(replServer);
  const new_server = replaceEval(replServer);
  if (getMajorNodeVersion() >= 12) {
    //
  } else {
    replaceCompleter(new_server);
  }
  return new_server;
};
