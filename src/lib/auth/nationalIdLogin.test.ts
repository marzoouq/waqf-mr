import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api/rpc';
import { handleNationalIdLogin } from '@/lib/auth/nationalIdLogin';

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), setSession: vi.fn(), log: vi.fn() }));
vi.mock('@/lib/api/invoke', () => ({ invoke: mocks.invoke }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { setSession: mocks.setSession } } }));
vi.mock('@/lib/services/accessLogService', () => ({ logAccessEvent: mocks.log }));

const notify = { error: vi.fn(), success: vi.fn(), info: vi.fn(), warning: vi.fn(), dismissAll: vi.fn() };
const state = { nidLockedUntil: null, setNidLockedUntil: vi.fn(), setNidAttemptsRemaining: vi.fn() };
const id = '1000000008';
function httpError(status: number, body: unknown) {
  return new ApiError({ category: status === 429 ? 'rate_limit' : 'validation', status }, {
    context: new Response(JSON.stringify(body), { status }),
  });
}
beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); });

describe('الدخول بالهوية — أخطاء الخادم ليست أخطاء اتصال', () => {
  it('يعرض رفض الهوية من HTTP 400 دون إنشاء جلسة', async () => {
    mocks.invoke.mockRejectedValueOnce(httpError(400, { error: 'رقم الهوية غير صالح', remaining: 2 }));
    expect(await handleNationalIdLogin(id, 'password123', state, notify)).toBe(false);
    expect(notify.error).toHaveBeenCalledWith('رقم الهوية غير صالح');
    expect(state.setNidAttemptsRemaining).toHaveBeenCalledWith(2);
    expect(mocks.setSession).not.toHaveBeenCalled();
  });
  it('يحترم مدة 3600 ثانية من HTTP 429 دون إعادة محاولة', async () => {
    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now);
    mocks.invoke.mockRejectedValueOnce(httpError(429, {
      error: 'تم تجاوز حد المحاولات، يرجى الانتظار', remaining: 0, retry_after: 3600,
    }));
    await handleNationalIdLogin(id, 'password123', state, notify);
    expect(state.setNidLockedUntil).toHaveBeenCalledWith(now + 3600 * 1000);
    expect(state.setNidAttemptsRemaining).toHaveBeenCalledWith(0);
    expect(mocks.invoke).toHaveBeenCalledTimes(1);
    expect(mocks.invoke).toHaveBeenCalledWith('lookup-national-id', expect.any(Object),
      { maxAttempts: 1, treatDataErrorAsFailure: false });
    vi.restoreAllMocks();
  });
  it('يبقي خطأ الشبكة الحقيقي مميزاً', async () => {
    mocks.invoke.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await handleNationalIdLogin(id, 'password123', state, notify);
    expect(notify.error).toHaveBeenCalledWith('حدث خطأ في الاتصال، يرجى المحاولة مرة أخرى');
  });
  it('لا يعرض تفاصيل خادم مجهولة', async () => {
    mocks.invoke.mockRejectedValueOnce(httpError(500, { error: 'secret database detail' }));
    await handleNationalIdLogin(id, 'password123', state, notify);
    expect(notify.error).toHaveBeenCalledWith('الخدمة غير متاحة حالياً. يرجى المحاولة بعد قليل');
  });
  it('لا يحوّل خطأ الجسم الناجح إلى بيانات دخول خاطئة', async () => {
    mocks.invoke.mockResolvedValueOnce({ error: 'رقم الهوية غير صالح', remaining: 1 });
    await handleNationalIdLogin(id, 'password123', state, notify);
    expect(notify.error).toHaveBeenCalledWith('رقم الهوية غير صالح');
  });
  it.each(['short', 'a'.repeat(129)])('يرفض طول كلمة المرور غير المقبول محلياً', async (password) => {
    await handleNationalIdLogin(id, password, state, notify);
    expect(mocks.invoke).not.toHaveBeenCalled();
    expect(mocks.setSession).not.toHaveBeenCalled();
  });
  it('يثبت الجلسة فقط بعد نجاح الهوية وكلمة المرور', async () => {
    const session = { access_token: 'test-access', refresh_token: 'test-refresh' };
    mocks.invoke.mockResolvedValueOnce({ found: true, session });
    mocks.setSession.mockResolvedValueOnce({ error: null });
    expect(await handleNationalIdLogin(id, 'password123', state, notify)).toBe(true);
    expect(mocks.setSession).toHaveBeenCalledWith(session);
  });
  it('لا ينشئ جلسة عند كلمة المرور الخاطئة', async () => {
    mocks.invoke.mockResolvedValueOnce({ found: true, auth_error: 'بيانات الدخول غير صحيحة' });
    expect(await handleNationalIdLogin(id, 'password123', state, notify)).toBe(false);
    expect(mocks.setSession).not.toHaveBeenCalled();
  });
});