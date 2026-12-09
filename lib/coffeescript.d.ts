import type nodeRepl from 'node:repl';
import type { RinoreOptions } from './types.js';
type ReplServer = nodeRepl.REPLServer & {
    original_eval: nodeRepl.REPLEval;
};
export declare const start: (rinoreOptions: RinoreOptions) => ReplServer;
export {};
