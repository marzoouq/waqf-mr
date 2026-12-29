/**
 * إذن أقسام المحاسب للوظائف التي تقرأ بصلاحية الخادم (تتجاوز سياسات الجداول).
 * الناظر مسموح دائماً؛ المحاسب يُرفض إن أغلق الناظر أي قسم مطلوب. عند تعذر التحقق: رفض.
 */
interface GuardClient {
  // deno-lint-ignore no-explicit-any
  from: (table: string) => any;
  // deno-lint-ignore no-explicit-any
  rpc: (fn: string, args: Record<string, unknown>) => any;
}

/** الأقسام التي تظهر أرقامها في ملخصات السنوات. */
export const YEAR_SUMMARY_SECTIONS = ["accounts", "income", "expenses"] as const;

export async function sectionsAllowed(
  admin: GuardClient,
  userId: string,
  sections: readonly string[],
): Promise<boolean> {
  const { data: adminRole, error } = await admin
    .from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (error) return false;
  if (adminRole) return true;
  const checks = await Promise.all(
    sections.map((section) => admin.rpc("accountant_section_allowed", { _section: section })),
  );
  return checks.every((c) => !c.error && c.data === true);
}

/** رد 403 موحّد عند إغلاق القسم، أو null عند السماح. */
export async function denyUnlessYearSummaryAllowed(
  admin: GuardClient,
  userId: string,
  headers: Record<string, string>,
): Promise<Response | null> {
  if (await sectionsAllowed(admin, userId, YEAR_SUMMARY_SECTIONS)) return null;
  return new Response(
    JSON.stringify({ error: "لا تملك صلاحية عرض هذه البيانات المالية. راجع ناظر الوقف." }),
    { status: 403, headers },
  );
}
