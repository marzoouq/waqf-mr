-- 1) ملخصا الدخل والمصروفات: بصلاحية المستدعي (تُطبّق سياسات الجداول) ولا استدعاء للزوار
ALTER FUNCTION public.get_income_summary_by_source(uuid) SECURITY INVOKER;
ALTER FUNCTION public.get_expense_summary_by_type(uuid) SECURITY INVOKER;
REVOKE ALL ON FUNCTION public.get_income_summary_by_source(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_expense_summary_by_type(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_income_summary_by_source(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_expense_summary_by_type(uuid) TO authenticated, service_role;

-- 2) ملخصا السنوات: عبر وظائف الخادم التي تتحقق من الدور وإذن الأقسام فقط
REVOKE ALL ON FUNCTION public.get_multi_year_summary(uuid[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_year_comparison_summary(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_multi_year_summary(uuid[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_year_comparison_summary(uuid, uuid) TO service_role;

-- 3) سجل الوصول: لا هوية يختارها المستدعي
CREATE OR REPLACE FUNCTION public.log_access_event(p_event_type text, p_email text DEFAULT NULL::text, p_user_id uuid DEFAULT NULL::uuid, p_target_path text DEFAULT NULL::text, p_device_info text DEFAULT NULL::text, p_metadata jsonb DEFAULT '{}'::jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_caller uuid;
  v_metadata jsonb;
  v_rate_key text;
  v_window_start timestamptz;
  v_count integer;
  v_limit integer := 120;
  v_session text;
  v_ip text;
  v_headers jsonb;
  v_trusted boolean;
BEGIN
  IF p_event_type NOT IN (
    'login_success','login_failed','logout','idle_logout',
    'unauthorized_access','signup_attempt','role_fetch','client_error',
    'session_expired','diagnostics_run','page_view','page_exit',
    'ip_blocked','ip_unblocked'
  ) THEN
    RAISE EXCEPTION 'نوع حدث غير صالح';
  END IF;

  v_caller := auth.uid();
  -- الهوية من الجلسة الموثقة فقط؛ وظائف الخادم وحدها تمرّر هوية مستخدم تحققت منه.
  -- الزائر يُسجَّل بلا هوية: ما يرسله من معرّف أو بريد لا يُحفظ.
  v_trusted := COALESCE(auth.role(), '') = 'service_role';

  IF p_user_id IS NOT NULL AND v_caller IS NOT NULL AND p_user_id != v_caller THEN
    RAISE EXCEPTION 'لا يمكن تسجيل حدث باسم مستخدم آخر';
  END IF;

  v_metadata := COALESCE(p_metadata, '{}'::jsonb);
  IF pg_column_size(v_metadata) > 4096 THEN
    v_metadata := jsonb_build_object('truncated', true);
  END IF;

  v_session := LEFT(NULLIF(v_metadata->>'session_id', ''), 64);

  IF COALESCE(auth.role(), '') = 'service_role' THEN
    -- وظائف الخادم الموثوقة تمرّر العنوان الذي استخرجته بنفسها
    v_ip := LEFT(NULLIF(v_metadata->>'ip_address', ''), 64);
  ELSE
    -- الزوار والمستخدمون: العنوان من ترويسة الاتصال التي تضبطها البوابة، ويُهمل ما يرسله المستدعي
    BEGIN
      v_headers := NULLIF(current_setting('request.headers', true), '')::jsonb;
    EXCEPTION WHEN others THEN
      v_headers := NULL;
    END;
    v_ip := LEFT(NULLIF(btrim(v_headers->>'cf-connecting-ip'), ''), 64);
    IF v_ip IS NOT NULL AND v_ip !~ '^[0-9a-fA-F:.]{3,64}$' THEN
      v_ip := NULL;
    END IF;
    v_metadata := v_metadata - 'ip_address';
  END IF;

  v_rate_key := 'log_access_event:' || p_event_type || ':' ||
                COALESCE(v_caller::text, LEFT(COALESCE(p_email, 'anon'), 64));

  v_window_start := date_trunc('minute', now());

  INSERT INTO public.rate_limits AS rl (key, count, window_start)
  VALUES (v_rate_key, 1, v_window_start)
  ON CONFLICT (key) DO UPDATE
    SET count = CASE WHEN rl.window_start < v_window_start THEN 1 ELSE rl.count + 1 END,
        window_start = CASE WHEN rl.window_start < v_window_start THEN v_window_start ELSE rl.window_start END
  RETURNING count INTO v_count;

  IF v_count > v_limit THEN
    RETURN;
  END IF;

  INSERT INTO public.access_log (
    event_type, email, user_id, target_path, device_info, metadata, ip_address, session_id
  ) VALUES (
    p_event_type,
    CASE WHEN v_trusted THEN LEFT(p_email, 320) END,
    CASE WHEN v_trusted THEN COALESCE(p_user_id, v_caller) ELSE v_caller END,
    LEFT(p_target_path, 500),
    LEFT(p_device_info, 500),
    v_metadata,
    v_ip,
    v_session
  );
END;
$function$;
GRANT EXECUTE ON FUNCTION public.log_access_event(text, text, uuid, text, text, jsonb) TO anon, authenticated, service_role;

-- 4) منشئ سند الصرف
CREATE OR REPLACE FUNCTION public.guard_voucher_direct_approval()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  -- منشئ السند هو المستخدم الحالي دائماً؛ منه يُحسم منع الاعتماد الذاتي
  IF TG_OP = 'INSERT' AND auth.uid() IS NOT NULL AND NEW.created_by IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'منشئ سند الصرف يجب أن يكون المستخدم الحالي';
  END IF;
  IF TG_OP = 'INSERT' AND NEW.status <> 'draft' THEN
    RAISE EXCEPTION 'سند الصرف يُنشأ مسودة فقط';
  END IF;
  IF TG_OP = 'INSERT' AND (NEW.approved_by IS NOT NULL OR NEW.approved_at IS NOT NULL) THEN
    RAISE EXCEPTION 'لا يُعتمد سند الصرف عند إنشائه';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.status = 'approved' AND OLD.status IS DISTINCT FROM 'approved'
     AND coalesce(current_setting('app.voucher_approval', true), '') <> 'on' THEN
    RAISE EXCEPTION 'الاعتماد يتم عبر إجراء الاعتماد فقط';
  END IF;
  IF TG_OP = 'UPDATE' AND (NEW.approved_by IS DISTINCT FROM OLD.approved_by)
     AND coalesce(current_setting('app.voucher_approval', true), '') <> 'on' THEN
    RAISE EXCEPTION 'لا يجوز تعديل المعتمِد مباشرة';
  END IF;
  IF NEW.approved_by IS NOT NULL AND NEW.approved_by = NEW.created_by
     AND NEW.approved_by IS DISTINCT FROM OLD.approved_by THEN
    RAISE EXCEPTION 'لا يجوز اعتماد سند صرف أنشأته بنفسك';
  END IF;
  RETURN NEW;
END $function$;

-- 5) رافع ملف العقد
CREATE OR REPLACE FUNCTION public.validate_contract_document()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_status text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.mime_type NOT IN ('application/pdf','image/jpeg','image/png') THEN
      RAISE EXCEPTION 'نوع الملف غير مقبول — PDF أو JPG أو PNG فقط';
    END IF;
    IF NEW.file_size_bytes > 10485760 THEN RAISE EXCEPTION 'حجم الملف يتجاوز 10 ميغابايت'; END IF;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.is_current = false AND NEW.is_current = true THEN
    RAISE EXCEPTION 'لا يمكن إعادة تفعيل نسخة مؤرشفة';
  END IF;
  -- الرافع والملف نفسه ثابتان بعد الرفع؛ المسموح هو الأرشفة وبيانات إيجار فقط
  IF TG_OP = 'UPDATE' AND auth.uid() IS NOT NULL
     AND (NEW.uploaded_by IS DISTINCT FROM OLD.uploaded_by
          OR NEW.contract_id IS DISTINCT FROM OLD.contract_id
          OR NEW.storage_path IS DISTINCT FROM OLD.storage_path
          OR NEW.file_name IS DISTINCT FROM OLD.file_name
          OR NEW.mime_type IS DISTINCT FROM OLD.mime_type
          OR NEW.file_size_bytes IS DISTINCT FROM OLD.file_size_bytes
          OR NEW.created_at IS DISTINCT FROM OLD.created_at) THEN
    RAISE EXCEPTION 'لا يجوز تغيير رافع ملف العقد أو الملف نفسه بعد رفعه';
  END IF;
  SELECT fy.status INTO v_status FROM contracts c JOIN fiscal_years fy ON fy.id = c.fiscal_year_id WHERE c.id = NEW.contract_id;
  IF v_status = 'closed' AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'السنة المالية مقفلة — التعديل للناظر فقط';
  END IF;
  RETURN NEW;
END; $function$;

-- 6) الفروق المرحّلة: المحاسب يقرأ فقط؛ الكتابة عبر إجراء التوزيع
DROP POLICY IF EXISTS "Accountants can manage advance_carryforward" ON public.advance_carryforward;
CREATE POLICY "Accountants can view advance_carryforward" ON public.advance_carryforward
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'accountant'::app_role));
