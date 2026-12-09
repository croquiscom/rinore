import { describe } from 'vitest';
import case_basic from './typescript/basic.js';
import case_complete from './typescript/complete.js';
import case_promise from './typescript/promise.js';
import case_require from './typescript/require.js';
import case_type_stripping from './typescript/type_stripping.js';

describe('typescript', () => {
  case_basic();
  case_require();
  case_promise();
  case_complete();
});

describe('typescript (type stripping)', () => {
  case_basic({ typeCheck: false });
  case_require(['--no-type-check']);
  case_promise({ typeCheck: false });
  case_complete({ typeCheck: false });
  case_type_stripping();
});
