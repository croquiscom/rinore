import { describe, test } from 'vitest';
import { testSimpleTypescript as testSimple } from '../util.js';

const options = { typeCheck: false };

export default () => {
  describe('type stripping only', () => {
    test('type declarations', () => {
      const expressionList = ['type Point = { x: number }', 'const p: Point = { x: 1 }', 'p.x'];
      const expectedList = ['undefined', 'undefined', '1'];
      return testSimple(expressionList, expectedList, options);
    });

    test('generic call and satisfies', () => {
      const expressionList = ["const s = 'abc' satisfies string", 'Array.from<number>([1, 2]).length'];
      const expectedList = ['undefined', '2'];
      return testSimple(expressionList, expectedList, options);
    });

    test('syntax that needs transformation', () => {
      const expressionList = ['enum E { A }'];
      const expectedList = ['Uncaught SyntaxError: TypeScript enum is not supported in strip-only mode'];
      return testSimple(expressionList, expectedList, options);
    });

    test('syntax error', () => {
      const expressionList = ['1 + * 2'];
      const expectedList = ['Uncaught SyntaxError: Expression expected'];
      return testSimple(expressionList, expectedList, options);
    });

    test('type command', () => {
      const expressionList = ['.type Math'];
      const expectedList = ['Type information is not available without type checking.'];
      return testSimple(expressionList, expectedList, options);
    });
  });
};
