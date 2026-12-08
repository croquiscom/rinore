import { describe, test } from 'vitest';
import { testSimpleTypescript as testSimple } from '../util.js';

export default () => {
  describe('promise', () => {
    test('wait Promise resolve', () => {
      const expressionList = ["new Promise<string>(resolve => resolve('done'))"];
      const expectedList = ["'done'"];
      return testSimple(expressionList, expectedList);
    });

    test('set the resolved value to the variable', () => {
      const expressionList = ["const result = await new Promise<string>(resolve => resolve('done'))", 'result.length'];
      const expectedList = ['undefined', '4'];
      return testSimple(expressionList, expectedList);
    });
  });
};
