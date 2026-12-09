import { describe, test } from 'vitest';
import { testSpawnTypescript as testSpawn } from '../util.js';

export default (extra_arguments: string[] = []) => {
  describe('require', () => {
    test('use required module', () => {
      const argumentList = ['-r', 'lodash'];
      const expressionList = ['lodash([1, 2, 3]).map(v => v * 2).reverse().value()'];
      const expectedList = ["Loading module 'lodash'...", '[ 6, 4, 2 ]'];
      return testSpawn([...argumentList, ...extra_arguments], expressionList, expectedList);
    });

    test('specify an another name', () => {
      const argumentList = ['-r', 'lodash:l'];
      const expressionList = ['l([1, 2, 3]).map(v => v * 2).reverse().value()'];
      const expectedList = ["Loading module 'lodash' as 'l'...", '[ 6, 4, 2 ]'];
      return testSpawn([...argumentList, ...extra_arguments], expressionList, expectedList);
    });

    test('require an own file', () => {
      const argumentList = ['-r', 'samples/math_utils'];
      const expressionList = ['mathUtils.add(1, 2)', 'mathUtils.sub(10, 3)'];
      const expectedList = ["Loading module 'samples/math_utils'...", '3', '7'];
      return testSpawn([...argumentList, ...extra_arguments], expressionList, expectedList);
    });

    test('expose objects as global', () => {
      const argumentList = ['-r', 'samples/math_utils:*'];
      const expressionList = ['add(1, 2)', 'sub(10, 3)'];
      const expectedList = ["Loading module 'samples/math_utils' as '*'...", '3', '7'];
      return testSpawn([...argumentList, ...extra_arguments], expressionList, expectedList);
    });

    test('rinore.context', () => {
      const argumentList = ['-r', 'samples/math_utils'];
      const expressionList = ['mul(3, 7)'];
      const expectedList = ["Loading module 'samples/math_utils'...", '21'];
      return testSpawn([...argumentList, ...extra_arguments], expressionList, expectedList);
    });
  });
};
