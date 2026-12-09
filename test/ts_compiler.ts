import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { resolveTsCompiler } from '../src/ts_compiler.mjs';

function writePackage(dir: string, name: string, version: string) {
  const package_dir = path.join(dir, 'node_modules', name);
  fs.mkdirSync(package_dir, { recursive: true });
  fs.writeFileSync(path.join(package_dir, 'package.json'), JSON.stringify({ name, version, main: 'index.js' }));
  fs.writeFileSync(path.join(package_dir, 'index.js'), '');
}

describe('resolveTsCompiler', () => {
  let project_dir: string;

  beforeEach(() => {
    project_dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'rinore-ts-compiler-')));
  });

  afterEach(() => {
    fs.rmSync(project_dir, { recursive: true, force: true });
  });

  test('uses the default compiler with TypeScript 6', () => {
    writePackage(project_dir, 'typescript', '6.0.3');
    expect(resolveTsCompiler(project_dir)).toEqual({});
  });

  test('uses the default compiler when the project has no TypeScript', () => {
    expect(resolveTsCompiler(project_dir)).toEqual({});
  });

  test('falls back to @typescript/typescript6 with TypeScript 7', () => {
    writePackage(project_dir, 'typescript', '7.0.2');
    writePackage(project_dir, '@typescript/typescript6', '6.0.2');
    expect(resolveTsCompiler(project_dir, [project_dir])).toEqual({
      compiler: path.join(project_dir, 'node_modules', '@typescript', 'typescript6', 'index.js'),
    });
  });

  test('warns with TypeScript 7 when there is no fallback', () => {
    writePackage(project_dir, 'typescript', '7.0.2');
    expect(resolveTsCompiler(project_dir, [project_dir])).toEqual({
      warning:
        'TypeScript 7.0.2 does not provide the API that ts-node needs. Install @typescript/typescript6 to use TypeScript mode.',
    });
  });
});
