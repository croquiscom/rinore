import { describe, test } from 'vitest';
import type { RinoreOptions } from '../../src/types.js';
import { testSimpleTypescript as testSimple } from '../util.js';

export default (options: RinoreOptions = {}) => {
  describe('basic', () => {
    test('simple expression', () => {
      return testSimple(['1+2'], ['3'], options);
    });

    test('multiple statement', () => {
      return testSimple(['const a: number = 10', 'a * 2'], ['undefined', '20'], options);
    });

    test('use Node.js default modules', () => {
      return testSimple(["path.extname('index.html')"], ["'.html'"], options);
    });

    test('define function and call', () => {
      const expressionList = ['const sum = (a: number, b: number): number => a + b', 'sum(3, 8)'];
      const expectedList = ['undefined', '11'];
      return testSimple(expressionList, expectedList, options);
    });
  });
};
