import { afterEach, beforeEach, describe, test } from 'vitest';
import * as rinore_context from '../../src/context.js';
import type { RinoreOptions } from '../../src/types.js';
import { testCompleteTypescript as testComplete } from '../util.js';

export default (options: RinoreOptions = {}) => {
  describe('complete', () => {
    test('basic', () => {
      const runList: string[] = [];
      const code = 'console.lo';
      const expectedResult: [string[], string] = [['console.log'], 'console.lo'];
      const expectedOutput: string[] = [];
      return testComplete(runList, code, expectedResult, expectedOutput, options);
    });

    test('own code', () => {
      const runList: string[] = [
        'function addTwo(v: number): number { return v+2; }',
        'function addThree(v: number): number { return v+3; }',
      ];
      const code = 'ad';
      const expectedResult: [string[], string] = [['addThree', 'addTwo'], 'ad'];
      const expectedOutput: string[] = [];
      return testComplete(runList, code, expectedResult, expectedOutput, options);
    });

    describe.skip('function argument', () => {
      describe('by ways to define function', () => {
        beforeEach(() => {
          rinore_context.clearContext();
        });

        afterEach(() => {
          rinore_context.clearContext();
        });

        test('JavaScript function declaration', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/js_func_decl:*`], { silent: true });
          const runList: string[] = [];
          const code = 'funcJsDecl';
          const expectedResult: [string[], string] = [['funcJsDecl'], 'funcJsDecl'];
          const expectedOutput: string[] = ['funcJsDecl(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('JavaScript function expression', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/js_func_expr:*`], { silent: true });
          const runList: string[] = [];
          const code = 'funcJsExpr';
          const expectedResult: [string[], string] = [['funcJsExpr'], 'funcJsExpr'];
          const expectedOutput: string[] = ['funcJsExpr(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('JavaScript arrow function', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/js_func_arrow:*`], { silent: true });
          const runList: string[] = [];
          const code = 'funcJsArrow';
          const expectedResult: [string[], string] = [['funcJsArrow'], 'funcJsArrow'];
          const expectedOutput: string[] = ['funcJsArrow(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('CoffeeScript function', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/coffee_func:*`], { silent: true });
          const runList: string[] = [];
          const code = 'funcCoffee';
          const expectedResult: [string[], string] = [['funcCoffee'], 'funcCoffee'];
          const expectedOutput: string[] = ['funcCoffee(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('TypeScript function declaration', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/ts_func_decl:*`], { silent: true });
          const runList: string[] = [];
          const code = 'funcTsDecl';
          const expectedResult: [string[], string] = [['funcTsDecl'], 'funcTsDecl'];
          const expectedOutput: string[] = ['funcTsDecl(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('TypeScript function expression', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/ts_func_expr:*`], { silent: true });
          const runList: string[] = [];
          const code = 'funcTsExpr';
          const expectedResult: [string[], string] = [['funcTsExpr'], 'funcTsExpr'];
          const expectedOutput: string[] = ['funcTsExpr(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('TypeScript arrow function', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/ts_func_arrow:*`], { silent: true });
          const runList: string[] = [];
          const code = 'funcTsArrow';
          const expectedResult: [string[], string] = [['funcTsArrow'], 'funcTsArrow'];
          const expectedOutput: string[] = ['funcTsArrow(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('TypeScript class method', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/ts_class_method:*`], { silent: true });
          const runList: string[] = ['const instance = new TsClass()'];
          const code = 'instance.method';
          const expectedResult: [string[], string] = [['instance.method'], 'instance.method'];
          const expectedOutput: string[] = ['instance.method(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });
      });

      describe('various situation', () => {
        beforeEach(() => {
          rinore_context.clearContext();
        });

        afterEach(() => {
          rinore_context.clearContext();
        });

        test('with open parentheses', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/js_func_decl:*`], { silent: true });
          const runList: string[] = [];
          const code = 'funcJsDecl(';
          const expectedResult: [string[], string] = [['funcJsDecl'], 'funcJsDecl'];
          const expectedOutput: string[] = ['funcJsDecl(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('with extra space', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/js_func_decl:*`], { silent: true });
          const runList: string[] = [];
          const code = 'funcJsDecl ';
          const expectedResult: [string[], string] = [['funcJsDecl'], 'funcJsDecl'];
          const expectedOutput: string[] = ['funcJsDecl(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('inside expression', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/js_func_decl:*`], { silent: true });
          const runList: string[] = [];
          const code = 'console.log(funcJsDecl';
          const expectedResult: [string[], string] = [['funcJsDecl'], 'funcJsDecl'];
          const expectedOutput: string[] = ['funcJsDecl(\u001b[35mfoo, bar\u001b[39m)'];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });
      });

      describe('undetermined by longer name', () => {
        beforeEach(() => {
          rinore_context.clearContext();
        });

        afterEach(() => {
          rinore_context.clearContext();
        });

        test('no character at the end', () => {
          const runList: string[] = [];
          const code = 'fs.readFile';
          const expectedResult: [string[], string] = [['fs.readFile', 'fs.readFileSync'], 'fs.readFile'];
          const expectedOutput: string[] = [];
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('with open parentheses', () => {
          const runList: string[] = [];
          const code = 'fs.readFile(';
          const expectedResult: [string[], string] = [['fs.readFile'], 'fs.readFile'];
          const expectedOutput: string[] = [
            'fs.readFile(\u001b[35mpath: string | number | Buffer | url.URL, options: {\n    encoding?: null | undefined;\n    flag?: string | undefined;\n} | null | undefined, callback: (err: NodeJS.ErrnoException | null, data: Buffer\u001b[39m)',
          ];
          if (process.version.startsWith('v6.')) {
            expectedOutput[0] = expectedOutput[0].replace('callback', 'callback_');
          }
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });

        test('with extra space', async () => {
          await rinore_context.loadModules([`${__dirname}/../samples/js_func_decl:*`], { silent: true });
          const runList: string[] = [];
          const code = 'fs.readFile ';
          const expectedResult: [string[], string] = [['fs.readFile'], 'fs.readFile'];
          const expectedOutput: string[] = [
            'fs.readFile(\u001b[35mpath: string | number | Buffer | url.URL, options: {\n    encoding?: null | undefined;\n    flag?: string | undefined;\n} | null | undefined, callback: (err: NodeJS.ErrnoException | null, data: Buffer\u001b[39m)',
          ];
          if (process.version.startsWith('v6.')) {
            expectedOutput[0] = expectedOutput[0].replace('callback', 'callback_');
          }
          return testComplete(runList, code, expectedResult, expectedOutput, options);
        });
      });
    });
  });
};
