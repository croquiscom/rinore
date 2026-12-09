import { spawn } from 'node:child_process';
import stream from 'node:stream';
import { expect } from 'vitest';
import * as rinore from '../src/index.js';
import type { RinoreOptions } from '../src/types.js';

function testSimple(
  language: string,
  expressionList: string[],
  expectedList: string[],
  options: RinoreOptions = {},
): Promise<void> {
  let waitOutputResolve: () => void;
  const waitOutput = new Promise<void>((resolve) => {
    waitOutputResolve = resolve;
  });

  const input = new stream.Readable({
    read() {
      // nothing to do
    },
  });

  const logs: string[] = [];
  const output = new stream.Writable({
    objectMode: true,
    write(chunk: string, _encoding, callback) {
      if (chunk === 'rinore> ') {
        if (expressionList.length > 0) {
          input.push(`${expressionList.shift()}\n`);
        } else {
          input.push(null);
          waitOutputResolve();
        }
      } else {
        logs.push(chunk.trim());
      }
      callback();
    },
  });

  rinore.start({
    ...options,
    input,
    language,
    output,
  });
  return waitOutput.then(() => {
    expect(logs).toEqual(expectedList);
  });
}

export function testSimpleJavascript(expressionList: string[], expectedList: string[]): Promise<void> {
  return testSimple('javascript', expressionList, expectedList);
}

export function testSimpleCoffeescript(expressionList: string[], expectedList: string[]): Promise<void> {
  return testSimple('coffeescript', expressionList, expectedList);
}

export function testSimpleTypescript(
  expressionList: string[],
  expectedList: string[],
  options: RinoreOptions = {},
): Promise<void> {
  return testSimple('typescript', expressionList, expectedList, options);
}

function testSpawn(
  language: string,
  argumentList: string[],
  expressionList: string[],
  expectedList: string[],
): Promise<void> {
  let waitOutputResolve: () => void;
  const waitOutput = new Promise<void>((resolve) => {
    waitOutputResolve = resolve;
  });

  argumentList.push('-l', language);
  const logs: string[] = [];
  const child = spawn(`${import.meta.dirname}/../bin/rinore`, argumentList, {
    cwd: `${import.meta.dirname}/${language}`,
    env: Object.assign({}, process.env, { NODE_ENV: 'test' }),
  });
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (data: string) => {
    for (const line of data.split('\n')) {
      if (line === 'rinore> ') {
        if (expressionList.length > 0) {
          child.stdin.write(`${expressionList.shift()}\n`);
        } else {
          child.stdin.end();
          child.kill();
          waitOutputResolve();
        }
      } else {
        if (line.trim()) {
          logs.push(line.trim());
        }
      }
    }
  });
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (_data: string) => {
    // console.log(data);
  });

  return waitOutput.then(() => {
    expect(logs).toEqual(expectedList);
  });
}

export function testSpawnJavascript(
  argumentList: string[],
  expressionList: string[],
  expectedList: string[],
): Promise<void> {
  return testSpawn('javascript', argumentList, expressionList, expectedList);
}

export function testSpawnCoffeescript(
  argumentList: string[],
  expressionList: string[],
  expectedList: string[],
): Promise<void> {
  return testSpawn('coffeescript', argumentList, expressionList, expectedList);
}

export function testSpawnTypescript(
  argumentList: string[],
  expressionList: string[],
  expectedList: string[],
): Promise<void> {
  return testSpawn('typescript', argumentList, expressionList, expectedList);
}

function testComplete(
  language: string,
  runList: string[],
  code: string,
  expectedResult: [string[], string],
  expectedOutput: string[],
  options: RinoreOptions = {},
) {
  let waitOutputResolve: () => void;
  const waitOutput = new Promise<void>((resolve) => {
    waitOutputResolve = resolve;
  });

  const input = new stream.Readable({
    read() {
      // nothing to do
    },
  });

  const logs: string[] = [];
  const output = new stream.Writable({
    objectMode: true,
    write(chunk: string, _encoding, callback) {
      if (chunk === 'rinore> ') {
        if (runList.length > 0) {
          input.push(`${runList.shift()}\n`);
        } else {
          input.push(null);
          waitOutputResolve();
        }
      } else {
        if (chunk.trim()) {
          logs.push(chunk.trim());
        }
      }
      callback();
    },
  });

  const repl = rinore.start({
    ...options,
    input,
    language,
    output,
  });
  return waitOutput
    .then(() => {
      logs.length = 0; // ignore logs by runList
      return new Promise((resolve, reject) => {
        (repl as any).complete(code, (error: Error | undefined, result: [string[], string]) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        });
      });
    })
    .then((result) => {
      expect(result).toEqual(expectedResult);
      expect(logs).toEqual(expectedOutput);
    });
}

export function testCompleteJavascript(
  runList: string[],
  code: string,
  expectedResult: [string[], string],
  expectedOutput: string[],
): Promise<void> {
  return testComplete('javascript', runList, code, expectedResult, expectedOutput);
}

export function testCompleteCoffeescript(
  runList: string[],
  code: string,
  expectedResult: [string[], string],
  expectedOutput: string[],
): Promise<void> {
  return testComplete('coffeescript', runList, code, expectedResult, expectedOutput);
}

export function testCompleteTypescript(
  runList: string[],
  code: string,
  expectedResult: [string[], string],
  expectedOutput: string[],
  options: RinoreOptions = {},
): Promise<void> {
  return testComplete('typescript', runList, code, expectedResult, expectedOutput, options);
}
