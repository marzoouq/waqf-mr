/**
 * حارس انحدار: القيود الأمنية المضافة في الهجرة 0044 يجب أن تبقى في سجل الهجرات،
 * ونموذج المستفيد لا يعرض ربط الحساب لغير الناظر.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.cwd(), 'drizzle/migrations');
const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
const sql = files.map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
/** آخر تعريف لدالة في سجل الهجرات */
const lastDef = (fn: string): string => {
  const marker = `CREATE OR REPLACE FUNCTION public.${fn}(`;
  const i = sql.lastIndexOf(marker);
  return i < 0 ? '' : sql.slice(i, i + 16000);
};

describe('قيود الكتابة المباشرة والقراءة قبل النشر', () => {
  it('لا تُعاد سياسة كتابة المحاسب المباشرة على التوزيعات بعد حذفها', () => {
    const drop = sql.lastIndexOf('DROP POLICY IF EXISTS "Accountants can manage distributions"');
    const create = sql.lastIndexOf('CREATE POLICY "Accountants can manage distributions"');
    expect(drop).toBeGreaterThan(-1);
    expect(drop).toBeGreaterThan(create);
  });

  it('لا تُعاد قراءة الشجرة المحاسبية للمستفيد والواقف', () => {
    const drop = sql.lastIndexOf('DROP POLICY IF EXISTS "Authorized roles can view account_categories"');
    const create = sql.lastIndexOf('CREATE POLICY "Authorized roles can view account_categories"');
    expect(drop).toBeGreaterThan(-1);
    expect(drop).toBeGreaterThan(create);
  });

  it('التوزيع يرفض تكرار المستفيد', () => {
    expect(lastDef('execute_distribution')).toContain('لا يجوز تكرار المستفيد في قائمة التوزيع');
  });

  it('التذكرة لا تُغلق قبل حلها', () => {
    expect(lastDef('validate_support_ticket')).toContain("NEW.status = 'closed' AND OLD.status <> 'resolved'");
  });

  it('ربط المستفيد بحساب مستخدم مقصور على الناظر في قاعدة البيانات والنموذج', () => {
    expect(lastDef('guard_self_share_change')).toContain('ربط المستفيد بحساب مستخدم مقصور على الناظر');
    const form = readFileSync(join(process.cwd(), 'src/components/beneficiaries/admin/BeneficiaryFormDialog.tsx'), 'utf8');
    expect(form).toMatch(/canLinkAccount = role === 'admin'/);
    expect(form).toMatch(/\{canLinkAccount && <div/);
  });

  it('اللائحة وبنود التقرير السنوي للمستفيد بعد النشر فقط', () => {
    const bylaws = sql.slice(sql.lastIndexOf('CREATE POLICY "Authorized roles can view bylaws"'));
    expect(bylaws).toContain('is_visible AND public.bylaws_published()');
    const items = sql.slice(sql.lastIndexOf('CREATE POLICY "Authorized roles can view annual_report_items"'));
    expect(items.slice(0, 600)).toContain("s.status = 'published'");
  });
});

describe('نسبة السجلات لأصحابها وحجب الملخصات المالية', () => {
  it('ملخصا الدخل والمصروفات بصلاحية المستدعي وغير متاحين للزوار', () => {
    for (const fn of ['get_income_summary_by_source', 'get_expense_summary_by_type']) {
      const invoker = sql.lastIndexOf(`ALTER FUNCTION public.${fn}(uuid) SECURITY INVOKER`);
      expect(invoker).toBeGreaterThan(-1);
      expect(sql.lastIndexOf(`CREATE OR REPLACE FUNCTION public.${fn}(`)).toBeLessThan(invoker);
      expect(sql.slice(invoker)).toContain(`REVOKE ALL ON FUNCTION public.${fn}(uuid) FROM PUBLIC, anon`);
    }
  });

  it('ملخصات السنوات تفحص إذن الأقسام قبل القراءة بصلاحية الخادم', () => {
    for (const name of ['multi-year-summary', 'year-comparison-summary']) {
      const code = readFileSync(join(process.cwd(), `supabase/functions/${name}/index.ts`), 'utf8');
      const guard = code.indexOf('await denyUnlessYearSummaryAllowed(');
      expect(guard).toBeGreaterThan(-1);
      expect(guard).toBeLessThan(code.indexOf('admin.rpc('));
    }
  });

  it('سجل الوصول لا يحفظ هوية يختارها المستدعي', () => {
    expect(lastDef('log_access_event')).toContain('ELSE v_caller END');
    expect(lastDef('log_access_event')).not.toContain('COALESCE(v_caller, p_user_id)');
  });

  it('منشئ السند ورافع ملف العقد ثابتان', () => {
    expect(lastDef('guard_voucher_direct_approval')).toContain('NEW.created_by IS DISTINCT FROM auth.uid()');
    expect(lastDef('validate_contract_document')).toContain('NEW.uploaded_by IS DISTINCT FROM OLD.uploaded_by');
  });

  it('المحاسب لا يكتب على الفروق المرحّلة مباشرة', () => {
    const drop = sql.lastIndexOf('DROP POLICY IF EXISTS "Accountants can manage advance_carryforward"');
    expect(drop).toBeGreaterThan(-1);
    expect(drop).toBeGreaterThan(sql.lastIndexOf('CREATE POLICY "Accountants can manage advance_carryforward"'));
  });
});
