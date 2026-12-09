import { describe, test } from 'vitest';
import { testSimpleCoffeescript as testSimple } from '../util.js';

export default () => {
  describe('basic', () => {
    test('simple expression', () => {
      return testSimple(['1+2'], ['3']);
    });

    test('multiple statement', () => {
      return testSimple(['a = 10', 'a * 2'], ['10', '20']);
    });

    test('use Node.js default modules', () => {
      return testSimple(["path.extname 'index.html'"], ["'.html'"]);
    });

    test('define function and call', () => {
      const expressionList = ['sum = (a, b) -> a + b', 'sum 3, 8'];
      const expectedList = ['[Function: sum]', '11'];
      return testSimple(expressionList, expectedList);
    });
  });
};
