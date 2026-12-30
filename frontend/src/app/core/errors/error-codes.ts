import { HttpErrorResponse } from '@angular/common/http';
import { ErrorResponse } from '../api/models';

/**
 * Returns the error codes from a failed API call, or an empty list if the backend did not send any,
 * for example because it is unreachable.
 */
export function errorCodesOf(error: unknown): string[] {
  if (!(error instanceof HttpErrorResponse)) {
    return [];
  }

  const body: Partial<ErrorResponse> | null =
    typeof error.error === 'string' ? parse(error.error) : error.error;

  return Array.isArray(body?.errorCodes) ? body.errorCodes : [];
}

// The generated client reads errors as text when a successful response has no content.
function parse(body: string): Partial<ErrorResponse> | null {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}
