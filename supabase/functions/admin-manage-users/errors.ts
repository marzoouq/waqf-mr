/** Translate known operation failures without exposing provider or database details. */
export function getAdminError(error: unknown): { error: string; code: string } {
  const failure = error && typeof error === "object"
    ? error as { code?: unknown; message?: unknown }
    : {};
  const code = typeof failure.code === "string" ? failure.code : "";
  const message = typeof failure.message === "string" ? failure.message : "";
  if (code === "weak_password" || /password.*(weak|short|characters)|pwned|compromised|breach/i.test(message)) {
    return { code: "weak_password", error: "كلمة المرور مرفوضة من نظام الحماية؛ اختر كلمة مرور أقوى وغير شائعة أو مسرّبة" };
  }
  if (["email_exists", "user_already_exists"].includes(code) || /already.*(registered|exists)/i.test(message)) {
    return { code: "email_exists", error: "هذا البريد الإلكتروني مسجل بالفعل" };
  }
  const messages: Record<string, string> = {
    "email and password required": "البريد وكلمة المرور مطلوبان",
    "userId and role required": "معرف المستخدم والدور مطلوبان",
    "users array is required": "قائمة المستخدمين مطلوبة",
    "Maximum 50 users at a time": "الحد الأقصى 50 مستخدماً في المرة",
    "فشل تعيين الدور": "فشل تعيين الدور؛ لم يتم إنشاء الحساب",
    "فشل تحديث بيانات المستفيد": "فشل تحديث بيانات المستفيد؛ لم يتم إنشاء الحساب",
    "فشل إنشاء المستفيد": "فشل إنشاء المستفيد؛ لم يتم إنشاء الحساب",
  };
  const validationMessages = [
    "بريد إلكتروني غير صالح", "صيغة البريد الإلكتروني غير صالحة",
    "كلمة المرور يجب أن تكون بين 8 و 128 حرفاً", "معرف غير صالح", "دور غير صالح",
    "رقم الهوية يجب أن يكون 10 أرقام",
  ];
  if (messages[message] || validationMessages.includes(message)) {
    return { code: "invalid_operation", error: messages[message] ?? message };
  }
  // لا نُعيد نصوصاً داخلية أو بيانات قادمة من مزود المصادقة.
  if (["لا يمكنك", "فشل تحديث كلمة", "كلمة المرور", "رقم الهوية", "البريد", "دور غير صالح"].some(prefix => message.startsWith(prefix))) {
    return { code: "invalid_operation", error: message };
  }
  return { code: "operation_failed", error: "تعذّر تنفيذ العملية؛ يرجى المحاولة لاحقاً" };
}