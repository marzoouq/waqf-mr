import { ApiError } from '@/lib/api/rpc';
import { getSafeErrorMessage } from '@/utils/format/safeErrorMessage';

export class AdminOperationError extends Error {}

/** Read only the sanitized, coded response of the user-management function. */
export async function readAdminOperationError(error: ApiError): Promise<Error> {
  const cause = error.cause;
  if (!cause || typeof cause !== 'object' || !('context' in cause) || !(cause.context instanceof Response)) {
    return Object.assign(new Error(error.message), { cause: error });
  }
  const body: unknown = await cause.context.clone().json().catch(() => null);
  if (body && typeof body === 'object' && 'code' in body && 'error' in body
    && typeof body.code === 'string' && typeof body.error === 'string'
    && ['weak_password', 'email_exists', 'invalid_operation', 'operation_failed'].includes(body.code)
    && body.error.length <= 300 && /^[\u0600-\u06ff]/.test(body.error)) {
    return Object.assign(new AdminOperationError(body.error), { cause: error });
  }
  return Object.assign(new Error(error.message), { cause: error });
}

export function getAdminOperationMessage(error: unknown): string {
  return error instanceof AdminOperationError ? error.message : getSafeErrorMessage(error);
}