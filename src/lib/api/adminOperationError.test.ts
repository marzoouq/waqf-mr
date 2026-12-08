import { describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api/rpc';
import { getAdminOperationMessage, readAdminOperationError } from '@/lib/api/adminOperationError';

function httpError(body: unknown) {
  return new ApiError({ category: 'validation', status: 400, message: 'Edge Function returned a non-2xx status code' }, {
    context: new Response(JSON.stringify(body), { status: 400 }),
  });
}

describe('admin operation failures', () => {
  it('preserves coded password rejection through the transport to the user', async () => {
    const message = 'كلمة المرور مرفوضة من نظام الحماية';
    const error = await readAdminOperationError(httpError({ code: 'weak_password', error: message }));
    expect(getAdminOperationMessage(error)).toBe(message);
  });

  it('preserves duplicate-email rejection', async () => {
    const error = await readAdminOperationError(httpError({ code: 'email_exists', error: 'هذا البريد الإلكتروني مسجل بالفعل' }));
    expect(getAdminOperationMessage(error)).toBe('هذا البريد الإلكتروني مسجل بالفعل');
  });

  it('does not expose uncoded or internal provider errors', async () => {
    for (const body of [{ error: 'private database detail' }, { code: 'unknown', error: 'تفاصيل داخلية' }]) {
      const error = await readAdminOperationError(httpError(body));
      expect(getAdminOperationMessage(error)).toBe('حدث خطأ غير متوقع. يرجى المحاولة لاحقاً');
    }
  });
});