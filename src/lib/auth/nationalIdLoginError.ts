import { ApiError } from '@/lib/api/rpc';

export interface NidResponse {
  error?: string;
  remaining?: number;
  retry_after?: number;
  found?: boolean;
  masked_email?: string;
  auth_error?: string;
  session?: { access_token: string; refresh_token: string };
}

const SAFE_ERRORS = new Set([
  'يرجى إدخال رقم الهوية وكلمة المرور',
  'رقم الهوية يجب أن يكون 10 أرقام',
  'رقم الهوية غير صالح',
  'تم تجاوز حد المحاولات، يرجى الانتظار',
  'خطأ مؤقت في الخادم، يرجى المحاولة لاحقاً',
  'خطأ في إعدادات الخادم',
  'خطأ في معالجة الطلب',
]);

/** Read only known public errors; never expose arbitrary server details. */
export async function readNationalIdLoginError(error: unknown): Promise<NidResponse> {
  const cause = error instanceof ApiError ? error.cause : error;
  const context = cause && typeof cause === 'object' && 'context' in cause ? cause.context : null;
  const status = context instanceof Response ? context.status : error instanceof ApiError ? error.status : undefined;
  if (context instanceof Response) {
    const body: unknown = await context.clone().json().catch(() => null);
    if (body && typeof body === 'object' && 'error' in body
      && typeof body.error === 'string' && SAFE_ERRORS.has(body.error)) {
      const remaining = 'remaining' in body && Number.isInteger(body.remaining)
        && typeof body.remaining === 'number' && body.remaining >= 0 ? body.remaining : undefined;
      const retryAfter = 'retry_after' in body && typeof body.retry_after === 'number'
        && Number.isFinite(body.retry_after) && body.retry_after > 0 && body.retry_after <= 3600
        ? Math.ceil(body.retry_after) : undefined;
      return { error: body.error, remaining, retry_after: status === 429 ? retryAfter ?? 300 : undefined };
    }
  }
  if (status === 429) return { error: 'تم تجاوز حد المحاولات، يرجى الانتظار', remaining: 0, retry_after: 300 };
  if (status === 400) return { error: 'يرجى مراجعة رقم الهوية وكلمة المرور' };
  if (status === 401 || status === 403) return { error: 'بيانات الدخول غير صحيحة' };
  if (status && status >= 500) return { error: 'الخدمة غير متاحة حالياً. يرجى المحاولة بعد قليل' };
  return { error: 'حدث خطأ في الاتصال، يرجى المحاولة مرة أخرى' };
}