-- 1) طابور البريد: للخادم فقط
REVOKE ALL ON FUNCTION public.read_email_batch(text, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.delete_email(text, bigint) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_email(text, bigint) TO service_role;
GRANT EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) TO service_role;

-- 2) ملخص اللوحة: يُستدعى من وظيفة الخادم بعد التحقق من الدور فقط
REVOKE ALL ON FUNCTION public.get_dashboard_full_summary(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_dashboard_full_summary(uuid) TO service_role;

-- 3) المحاسب يتبع إذن الناظر على الحسابات الختامية والدخل
DROP POLICY IF EXISTS "Accountant accounts follow admin permission" ON public.accounts;
CREATE POLICY "Accountant accounts follow admin permission" ON public.accounts
AS RESTRICTIVE FOR ALL TO authenticated
USING (public.has_role(auth.uid(),'admin'::app_role) OR NOT public.has_role(auth.uid(),'accountant'::app_role) OR public.accountant_section_allowed('accounts'))
WITH CHECK (public.has_role(auth.uid(),'admin'::app_role) OR NOT public.has_role(auth.uid(),'accountant'::app_role) OR public.accountant_section_allowed('accounts'));

DROP POLICY IF EXISTS "Accountant income follows admin permission" ON public.income;
CREATE POLICY "Accountant income follows admin permission" ON public.income
AS RESTRICTIVE FOR ALL TO authenticated
USING (public.has_role(auth.uid(),'admin'::app_role) OR NOT public.has_role(auth.uid(),'accountant'::app_role) OR public.accountant_section_allowed('income'))
WITH CHECK (public.has_role(auth.uid(),'admin'::app_role) OR NOT public.has_role(auth.uid(),'accountant'::app_role) OR public.accountant_section_allowed('income'));

-- 4) الحصص تُتحقق مقابل السجلات الفعلية للسنة لا مقابل أرقام يرسلها المستخدم
CREATE OR REPLACE FUNCTION public.guard_account_shares()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_admin_pct numeric; v_waqif_pct numeric; v_base numeric; v_ledger_income numeric; v_ledger_expenses numeric;
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.admin_share IS NOT DISTINCT FROM OLD.admin_share
     AND NEW.waqif_share IS NOT DISTINCT FROM OLD.waqif_share
     AND NEW.total_income IS NOT DISTINCT FROM OLD.total_income
     AND NEW.total_expenses IS NOT DISTINCT FROM OLD.total_expenses
     AND NEW.zakat_amount IS NOT DISTINCT FROM OLD.zakat_amount THEN
    RETURN NEW;
  END IF;
  IF COALESCE(NEW.admin_share,0) = 0 AND COALESCE(NEW.waqif_share,0) = 0 THEN
    RETURN NEW;
  END IF;
  SELECT COALESCE(NULLIF(value,'')::numeric,10) INTO v_admin_pct FROM public.app_settings WHERE key='admin_share_percentage';
  SELECT COALESCE(NULLIF(value,'')::numeric,5) INTO v_waqif_pct FROM public.app_settings WHERE key='waqif_share_percentage';
  v_admin_pct := COALESCE(v_admin_pct,10); v_waqif_pct := COALESCE(v_waqif_pct,5);
  SELECT COALESCE(sum(amount),0) INTO v_ledger_income FROM public.income WHERE fiscal_year_id = NEW.fiscal_year_id;
  SELECT COALESCE(sum(amount),0) INTO v_ledger_expenses FROM public.expenses WHERE fiscal_year_id = NEW.fiscal_year_id;
  IF COALESCE(NEW.total_income,0) > v_ledger_income + 0.01
     OR COALESCE(NEW.total_expenses,0) < v_ledger_expenses - 0.01 THEN
    RAISE EXCEPTION 'إجمالي الدخل أو المصروفات لا يطابق السجلات الفعلية للسنة المالية';
  END IF;
  v_base := GREATEST(0, COALESCE(NEW.total_income,0) - COALESCE(NEW.total_expenses,0) - COALESCE(NEW.zakat_amount,0));
  IF (COALESCE(NEW.admin_share,0) <> 0 AND abs(NEW.admin_share - round(v_base*v_admin_pct/100,2)) > 0.01)
     OR (COALESCE(NEW.waqif_share,0) <> 0 AND abs(NEW.waqif_share - round(v_base*v_waqif_pct/100,2)) > 0.01) THEN
    RAISE EXCEPTION 'حصة الناظر أو الواقف لا تطابق النسب المعتمدة';
  END IF;
  RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.guard_account_shares() FROM PUBLIC, anon, authenticated;

-- 5) التحصيل: لا دخل بمبلغ يحدده المستخدم
CREATE OR REPLACE FUNCTION public.upsert_tenant_payment(p_contract_id uuid, p_paid_months integer, p_notes text DEFAULT NULL::text, p_payment_amount numeric DEFAULT 0, p_property_id uuid DEFAULT NULL::uuid, p_fiscal_year_id uuid DEFAULT NULL::uuid, p_tenant_name text DEFAULT NULL::text, p_payment_date date DEFAULT CURRENT_DATE)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_old_paid_months int;
  v_diff int;
  v_contract_payment_count int;
  v_deleted_income int := 0;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') AND NOT public.has_role(auth.uid(), 'accountant') THEN
    RAISE EXCEPTION 'غير مصرح بتعديل بيانات التحصيل';
  END IF;

  -- الدخل يُسجَّل حصراً عبر سداد الفواتير؛ لا يُقبل مبلغ يحدده المستدعي
  IF COALESCE(p_payment_amount, 0) <> 0 THEN
    RAISE EXCEPTION 'تسجيل الدخل يتم عبر سداد الفواتير فقط';
  END IF;

  IF p_paid_months < 0 THEN
    RAISE EXCEPTION 'عدد الدفعات المسددة لا يمكن أن يكون سالباً';
  END IF;

  SELECT payment_count INTO v_contract_payment_count
  FROM contracts WHERE id = p_contract_id;

  IF v_contract_payment_count IS NULL THEN
    RAISE EXCEPTION 'العقد غير موجود';
  END IF;

  IF p_paid_months > v_contract_payment_count THEN
    RAISE EXCEPTION 'عدد الدفعات المسددة (%) يتجاوز عدد دفعات العقد (%)', p_paid_months, v_contract_payment_count;
  END IF;

  SELECT tp.paid_months INTO v_old_paid_months
  FROM tenant_payments tp
  WHERE tp.contract_id = p_contract_id
  FOR UPDATE;

  IF v_old_paid_months IS NULL THEN
    v_old_paid_months := 0;
  END IF;

  INSERT INTO tenant_payments (contract_id, paid_months, notes)
  VALUES (p_contract_id, p_paid_months, p_notes)
  ON CONFLICT (contract_id) DO UPDATE
    SET paid_months = EXCLUDED.paid_months,
        notes = EXCLUDED.notes,
        updated_at = now();

  v_diff := p_paid_months - v_old_paid_months;

  IF v_diff < 0 THEN
    WITH to_delete AS (
      SELECT id FROM income
      WHERE contract_id = p_contract_id
        AND notes LIKE 'تحصيل تلقائي%'
      ORDER BY created_at DESC
      LIMIT ABS(v_diff)
    )
    DELETE FROM income WHERE id IN (SELECT id FROM to_delete);
    GET DIAGNOSTICS v_deleted_income = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object(
    'old_paid_months', v_old_paid_months,
    'new_paid_months', p_paid_months,
    'income_created', 0,
    'income_deleted', v_deleted_income
  );
END;
$function$;
REVOKE ALL ON FUNCTION public.upsert_tenant_payment(uuid, integer, text, numeric, uuid, uuid, text, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.upsert_tenant_payment(uuid, integer, text, numeric, uuid, uuid, text, date) TO authenticated, service_role;
-- النسخة القديمة التي تنشئ دخلاً بمبلغ المستدعي: تُحجب عن الجميع
REVOKE ALL ON FUNCTION public.upsert_tenant_payment(uuid, integer, text, numeric, uuid, uuid, text) FROM PUBLIC, anon, authenticated;
COMMENT ON FUNCTION public.upsert_tenant_payment(uuid, integer, text, numeric, uuid, uuid, text) IS 'DEPRECATED: replaced by the 8-argument version; income is recorded only by paying invoices';

-- 6) لا يؤكد أحد تسليم حصته بنفسه
CREATE OR REPLACE FUNCTION public.confirm_distribution_delivery(p_ids uuid[], p_paid_at date, p_method text, p_reference text DEFAULT NULL::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_count integer := 0; r record;
BEGIN
  IF NOT has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'تأكيد التسليم متاح للناظر فقط';
  END IF;
  IF EXISTS (SELECT 1 FROM distributions d JOIN beneficiaries b ON b.id = d.beneficiary_id
              WHERE d.id = ANY(p_ids) AND b.user_id = auth.uid()) THEN
    RAISE EXCEPTION 'لا يجوز تأكيد تسليم حصتك بنفسك';
  END IF;
  IF p_method NOT IN ('cash','bank_transfer','cheque','other') THEN
    RAISE EXCEPTION 'طريقة التسليم غير صحيحة';
  END IF;
  IF p_paid_at IS NULL OR p_paid_at > (now() AT TIME ZONE 'Asia/Riyadh')::date THEN
    RAISE EXCEPTION 'تاريخ التسليم غير صحيح';
  END IF;
  FOR r IN
    UPDATE distributions d SET status = 'paid', paid_at = p_paid_at::timestamptz,
      payment_method = p_method, payment_reference = NULLIF(btrim(p_reference), '')
    FROM beneficiaries b
    WHERE b.id = d.beneficiary_id AND d.id = ANY(p_ids) AND d.status = 'pending'
      AND b.user_id IS DISTINCT FROM auth.uid()
    RETURNING d.amount, b.user_id
  LOOP
    v_count := v_count + 1;
    IF r.user_id IS NOT NULL THEN
      INSERT INTO notifications(user_id, title, message, type, link)
      VALUES (r.user_id, 'تم تسليم حصتك',
        'تم تسليم مبلغ ' || to_char(r.amount, 'FM999,999,990.00') || ' ر.س من التوزيع.',
        'success', '/beneficiary/my-share');
    END IF;
  END LOOP;
  RETURN v_count;
END $function$;

-- 7) السلفة: لا إنشاء لسلفة معتمدة مسبقاً لصاحب الحساب نفسه
CREATE OR REPLACE FUNCTION public.guard_self_advance_status()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL
     OR NOT EXISTS (SELECT 1 FROM public.beneficiaries b WHERE b.id = NEW.beneficiary_id AND b.user_id = auth.uid()) THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IS DISTINCT FROM 'pending' OR NEW.approved_by IS NOT NULL
       OR NEW.approved_at IS NOT NULL OR NEW.paid_at IS NOT NULL THEN
      RAISE EXCEPTION 'لا يجوز اعتماد أو تعديل سلفتك بنفسك';
    END IF;
  ELSIF NEW.status IS DISTINCT FROM OLD.status OR NEW.approved_by IS DISTINCT FROM OLD.approved_by
        OR NEW.amount IS DISTINCT FROM OLD.amount THEN
    RAISE EXCEPTION 'لا يجوز اعتماد أو تعديل سلفتك بنفسك';
  END IF;
  RETURN NEW;
END $function$;
DROP TRIGGER IF EXISTS trg_guard_self_advance_status ON public.advance_requests;
CREATE TRIGGER trg_guard_self_advance_status BEFORE INSERT OR UPDATE ON public.advance_requests
FOR EACH ROW EXECUTE FUNCTION public.guard_self_advance_status();

-- 8) سجل الوصول: عنوان الزائر من الاتصال نفسه، لا من قيمة يرسلها الزائر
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
    LEFT(p_email, 320),
    COALESCE(v_caller, p_user_id),
    LEFT(p_target_path, 500),
    LEFT(p_device_info, 500),
    v_metadata,
    v_ip,
    v_session
  );
END;
$function$;