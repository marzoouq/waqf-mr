import { useFiscalYear } from '@/contexts/FiscalYearContext';
/**
 * Page hook: WaqfSettingsTab
 * يدير form state وحفظ بيانات الوقف والنسب المالية.
 */
import { useState, useEffect } from 'react';
import { uiNotify } from '@/lib/notify';
import { useAppSettings, useSetting } from '@/hooks/data/settings/app/useAppSettings';
import { SAVE_MESSAGES } from '@/lib/messages';

export interface WaqfFieldDef { key: string; label: string; maxPercentage?: number }

export const WAQF_FIELDS: WaqfFieldDef[] = [
  { key: 'waqf_name', label: 'اسم الوقف' },
  { key: 'waqf_founder', label: 'الواقف' },
  { key: 'waqf_admin', label: 'الناظر' },
  { key: 'waqf_deed_number', label: 'رقم صك الوقف' },
  { key: 'waqf_deed_date', label: 'تاريخ صك الوقف' },
  { key: 'waqf_nazara_number', label: 'رقم صك النظارة' },
  { key: 'waqf_nazara_date', label: 'تاريخ صك النظارة' },
  { key: 'waqf_court', label: 'المحكمة' },
];

export const FINANCIAL_FIELDS: WaqfFieldDef[] = [
  { key: 'admin_share_percentage', label: 'نسبة الناظر (%)', maxPercentage: 10 },
  { key: 'waqif_share_percentage', label: 'نسبة الواقف (%)', maxPercentage: 10 },
  { key: 'zakat_percentage', label: 'نسبة الزكاة (%)', maxPercentage: 100 },
];

export const useWaqfSettingsTab = () => {
  // السنة المالية تُعرض للقراءة فقط من السنة الفعلية — تُدار من تبويب السنوات المالية
  const { fiscalYear } = useFiscalYear();
  const fiscalYearLabel = fiscalYear?.label ?? '—';
  const { data: settings, isLoading, updateSettingsBatch } = useAppSettings();
  const waqfLogoUrl = useSetting('waqf_logo_url');
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- تهيئة form من useAppSettings (مصدر خارجي)
    if (settings) setFormData({ ...settings });
  }, [settings]);

  const onFieldChange = (key: string, value: string) => {
    setFormData((p) => ({ ...p, [key]: value }));
  };

  const validatePercentage = (field: WaqfFieldDef, value: string): boolean => {
    if (field.maxPercentage === undefined) return true;
    const isRequired = field.maxPercentage === 10;
    if (value === '') {
      if (!isRequired) return true;
      uiNotify.error(`${field.label}: يجب إدخال رقم بين 0 و ${field.maxPercentage}؛ أدخل 0 إذا لم توجد حصة`);
      return false;
    }
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0 || num > field.maxPercentage) {
      uiNotify.error(`${field.label}: يجب إدخال رقم بين 0 و ${field.maxPercentage}`);
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const allFields = [...WAQF_FIELDS, ...FINANCIAL_FIELDS];
      const adminVal = parseFloat(formData['admin_share_percentage'] || '0') || 0;
      const waqifVal = parseFloat(formData['waqif_share_percentage'] || '0') || 0;
      if (adminVal + waqifVal > 100) {
        uiNotify.error('مجموع نسبة الناظر والواقف يتجاوز 100%');
        setSaving(false);
        return;
      }
      // حصة الناظر تُخفَّض من التطبيق ولا تُرفع (يُفرض في قاعدة البيانات أيضاً) — نرفض قبل الدفعة
      const savedAdmin = Number(settings?.['admin_share_percentage'] ?? '');
      if (Number.isFinite(savedAdmin) && adminVal > savedAdmin) {
        uiNotify.error(`لا يمكن رفع نسبة الناظر من داخل التطبيق؛ النسبة المعتمدة ${savedAdmin}%`);
        setSaving(false);
        return;
      }
      const now = new Date().toISOString();
      const rows: { key: string; value: string; updated_at: string }[] = [];
      for (const field of allFields) {
        const value = (formData[field.key] || '').trim();
        if (value.length > 500) { uiNotify.error(`${field.label} طويل جداً`); setSaving(false); return; }
        if (!validatePercentage(field, value)) { setSaving(false); return; }
        rows.push({ key: field.key, value, updated_at: now });
      }
      await updateSettingsBatch.mutateAsync(rows);
      uiNotify.success('تم حفظ البيانات بنجاح');
    } catch {
      uiNotify.error(SAVE_MESSAGES.saveError);
    } finally {
      setSaving(false);
    }
  };

  return { formData, onFieldChange, handleSave, saving, isLoading, waqfLogoUrl, fiscalYearLabel };
};
