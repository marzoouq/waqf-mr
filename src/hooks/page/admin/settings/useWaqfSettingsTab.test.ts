import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWaqfSettingsTab } from '@/hooks/page/admin/settings/useWaqfSettingsTab';

const mocks = vi.hoisted(() => ({
  settings: {} as Record<string, string>,
  save: vi.fn(),
  error: vi.fn(),
  success: vi.fn(),
}));

vi.mock('@/contexts/FiscalYearContext', () => ({
  useFiscalYear: () => ({ fiscalYear: { label: '2026-2027' } }),
}));
vi.mock('@/hooks/data/settings/app/useAppSettings', () => ({
  useAppSettings: () => ({ data: mocks.settings, isLoading: false, updateSettingsBatch: { mutateAsync: mocks.save } }),
  useSetting: () => '',
}));
vi.mock('@/lib/notify', () => ({ uiNotify: { error: mocks.error, success: mocks.success } }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.settings = { waqf_name: 'الوقف', admin_share_percentage: '10', waqif_share_percentage: '5', zakat_percentage: '2.5' };
  mocks.save.mockResolvedValue(undefined);
});

describe('useWaqfSettingsTab percentage validation', () => {
  it.each(['admin_share_percentage', 'waqif_share_percentage'])('يرفض 12%% للحقل %s ويبقي التعديلات دون إرسالها', async (key) => {
    const { result } = renderHook(useWaqfSettingsTab);
    act(() => {
      result.current.onFieldChange(key, '12');
      result.current.onFieldChange('waqf_name', 'اسم معدّل');
    });
    await act(async () => { await result.current.handleSave(); });
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.error).toHaveBeenCalled();
    expect(result.current.formData.waqf_name).toBe('اسم معدّل');
    expect(result.current.formData[key]).toBe('12');
    expect(result.current.saving).toBe(false);
  });

  it.each([
    ['admin_share_percentage', ''], ['waqif_share_percentage', '   '],
    ['admin_share_percentage', '-1'], ['waqif_share_percentage', '10.1'],
    ['admin_share_percentage', '5abc'], ['waqif_share_percentage', 'NaN'],
  ])('يرفض القيمة غير الصالحة %s = "%s" قبل الحفظ', async (key, value) => {
    const { result } = renderHook(useWaqfSettingsTab);
    act(() => result.current.onFieldChange(key, value));
    await act(async () => { await result.current.handleSave(); });
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.error).toHaveBeenCalled();
  });

  it.each(['0', '10', '5.5'])('يحفظ النسب المقبولة %s مع بيانات الوقف في دفعة واحدة', async (value) => {
    const { result } = renderHook(useWaqfSettingsTab);
    act(() => {
      result.current.onFieldChange('admin_share_percentage', value);
      result.current.onFieldChange('waqif_share_percentage', value);
      result.current.onFieldChange('waqf_court', 'محكمة الاختبار');
    });
    await act(async () => { await result.current.handleSave(); });
    expect(mocks.save).toHaveBeenCalledTimes(1);
    expect(mocks.save).toHaveBeenCalledWith(expect.arrayContaining([
      expect.objectContaining({ key: 'admin_share_percentage', value }),
      expect.objectContaining({ key: 'waqif_share_percentage', value }),
      expect.objectContaining({ key: 'waqf_court', value: 'محكمة الاختبار' }),
    ]));
    expect(mocks.error).not.toHaveBeenCalled();
  });

  it('يسمح بالتصحيح ثم حفظ التعديلات المعلّقة', async () => {
    const { result } = renderHook(useWaqfSettingsTab);
    act(() => {
      result.current.onFieldChange('admin_share_percentage', '12');
      result.current.onFieldChange('waqf_name', 'اسم معدّل');
    });
    await act(async () => { await result.current.handleSave(); });
    act(() => result.current.onFieldChange('admin_share_percentage', '9'));
    await act(async () => { await result.current.handleSave(); });
    expect(mocks.save).toHaveBeenCalledTimes(1);
    expect(mocks.save).toHaveBeenCalledWith(expect.arrayContaining([
      expect.objectContaining({ key: 'waqf_name', value: 'اسم معدّل' }),
      expect.objectContaining({ key: 'admin_share_percentage', value: '9' }),
    ]));
  });

  it('يبقي مجال نسبة الزكاة 0–100 كما كان', async () => {
    const { result } = renderHook(useWaqfSettingsTab);
    act(() => result.current.onFieldChange('zakat_percentage', '100'));
    await act(async () => { await result.current.handleSave(); });
    expect(mocks.save).toHaveBeenCalledWith(expect.arrayContaining([
      expect.objectContaining({ key: 'zakat_percentage', value: '100' }),
    ]));
  });

  it('يرفض رفع نسبة الناظر فوق المعتمدة ويسمح بخفضها', async () => {
    mocks.settings = { ...mocks.settings, admin_share_percentage: '7' };
    const { result } = renderHook(useWaqfSettingsTab);
    act(() => result.current.onFieldChange('admin_share_percentage', '8'));
    await act(async () => { await result.current.handleSave(); });
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.error).toHaveBeenCalledWith(expect.stringContaining('لا يمكن رفع نسبة الناظر'));

    act(() => result.current.onFieldChange('admin_share_percentage', '6'));
    await act(async () => { await result.current.handleSave(); });
    expect(mocks.save).toHaveBeenCalledTimes(1);
  });
});
