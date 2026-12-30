import { HttpErrorResponse } from '@angular/common/http';
import { errorCodesOf } from './error-codes';

describe('errorCodesOf', () => {
  it.each([
    { body: { errorCodes: ['a', 'b'] }, expected: ['a', 'b'] },
    { body: '{"errorCodes":["a"]}', expected: ['a'] },
    { body: '<html></html>', expected: [] },
    { body: '', expected: [] },
    { body: null, expected: [] },
    { body: new ProgressEvent('error'), expected: [] },
  ])('returns $expected for the body $body', ({ body, expected }) => {
    expect(errorCodesOf(new HttpErrorResponse({ error: body }))).toEqual(expected);
  });

  it('returns no codes for an error that is not an HTTP error', () => {
    expect(errorCodesOf(new Error('failure'))).toEqual([]);
  });
});
