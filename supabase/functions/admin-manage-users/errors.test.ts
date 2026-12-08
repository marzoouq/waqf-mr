import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { getAdminError } from "./errors.ts";

Deno.test("رفض كلمة المرور لا يتحول إلى خطأ عملية مجهول", () => {
  assertEquals(getAdminError({ code: "weak_password", message: "Password is known to be weak" }).code, "weak_password");
});

Deno.test("تكرار البريد مصنف دون كشف رسالة المزود", () => {
  assertEquals(getAdminError({ code: "email_exists", message: "provider detail" }), {
    code: "email_exists", error: "هذا البريد الإلكتروني مسجل بالفعل",
  });
});

Deno.test("فشل تعيين الدور يوضح التراجع عن إنشاء الحساب", () => {
  assertEquals(getAdminError(new Error("فشل تعيين الدور")).code, "invalid_operation");
});

Deno.test("الأخطاء الداخلية والقيم غير المعتادة لا تُكشف ولا تتسبب بانهيار المعالج", () => {
  for (const error of [null, "secret", { message: "database private detail" }, { message: 12 }]) {
    assertEquals(getAdminError(error), {
      code: "operation_failed", error: "تعذّر تنفيذ العملية؛ يرجى المحاولة لاحقاً",
    });
  }
});