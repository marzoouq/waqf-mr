
-- ═══ 1) التوزيعات: لا كتابة مباشرة للمحاسب؛ التوزيع عبر execute_distribution فقط ═══
DROP POLICY IF EXISTS "Accountants can manage distributions" ON public.distributions;

-- ═══ 2) سندات الصرف: السنة تتبع المصروف، والمراجع ثابتة لغير الناظر ═══
CREATE OR REPLACE FUNCTION public.guard_voucher_expense_binding()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_fy uuid;
BEGIN
  IF TG_OP = 'INSERT' OR NEW.expense_id IS DISTINCT FROM OLD.expense_id
     OR NEW.fiscal_year_id IS DISTINCT FROM OLD.fiscal_year_id THEN
    SELECT fiscal_year_id INTO v_fy FROM public.expenses WHERE id = NEW.expense_id;
    IF v_fy IS NULL OR NEW.fiscal_year_id IS DISTINCT FROM v_fy THEN
      RAISE EXCEPTION 'سنة سند الصرف يجب أن تطابق سنة المصروف المرتبط به';
    END IF;
  END IF;
  IF TG_OP = 'UPDATE' AND auth.uid() IS NOT NULL
     AND NOT public.has_role(auth.uid(), 'admin'::app_role)
     AND (NEW.expense_id IS DISTINCT FROM OLD.expense_id
          OR NEW.voucher_number IS DISTINCT FROM OLD.voucher_number
          OR NEW.created_by IS DISTINCT FROM OLD.created_by) THEN
    RAISE EXCEPTION 'لا يجوز تغيير المصروف أو رقم السند أو منشئه';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_voucher_expense_binding ON public.disbursement_vouchers;
CREATE TRIGGER trg_guard_voucher_expense_binding BEFORE INSERT OR UPDATE ON public.disbursement_vouchers
  FOR EACH ROW EXECUTE FUNCTION public.guard_voucher_expense_binding();

-- ═══ 3) السلف: الاعتماد والصرف عبر update_advance_status فقط ═══
-- current_user داخل الإجراءات المعتمدة هو مالكها؛ الكتابة المباشرة من المتصفح تكون authenticated
CREATE OR REPLACE FUNCTION public.guard_advance_direct_write()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF current_user NOT IN ('authenticated', 'anon') OR public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IS DISTINCT FROM 'pending' OR NEW.approved_by IS NOT NULL
       OR NEW.approved_at IS NOT NULL OR NEW.paid_at IS NOT NULL THEN
      RAISE EXCEPTION 'طلب السلفة يُنشأ معلقاً دون بيانات اعتماد أو صرف';
    END IF;
  ELSIF NEW.status IS DISTINCT FROM OLD.status OR NEW.approved_by IS DISTINCT FROM OLD.approved_by
        OR NEW.approved_at IS DISTINCT FROM OLD.approved_at OR NEW.paid_at IS DISTINCT FROM OLD.paid_at
        OR NEW.amount IS DISTINCT FROM OLD.amount OR NEW.fiscal_year_id IS DISTINCT FROM OLD.fiscal_year_id THEN
    RAISE EXCEPTION 'اعتماد السلفة وصرفها يتمان عبر إجراء الاعتماد فقط';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_advance_direct_write ON public.advance_requests;
CREATE TRIGGER trg_guard_advance_direct_write BEFORE INSERT OR UPDATE ON public.advance_requests
  FOR EACH ROW EXECUTE FUNCTION public.guard_advance_direct_write();

-- ═══ 4) اللائحة: المستفيد والواقف يريان المنشور الظاهر فقط ═══
CREATE OR REPLACE FUNCTION public.bylaws_published()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT COALESCE((SELECT value = 'true' FROM public.app_settings WHERE key = 'bylaws_published'), false)
$$;
REVOKE ALL ON FUNCTION public.bylaws_published() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bylaws_published() TO authenticated, service_role;
DROP POLICY IF EXISTS "Authorized roles can view bylaws" ON public.waqf_bylaws;
CREATE POLICY "Authorized roles can view bylaws" ON public.waqf_bylaws FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'accountant'::app_role)
  OR ((public.has_role(auth.uid(), 'beneficiary'::app_role) OR public.has_role(auth.uid(), 'waqif'::app_role))
      AND is_visible AND public.bylaws_published())
);

-- ═══ 5) التقرير السنوي: بنوده للمستفيد والواقف بعد النشر فقط ═══
DROP POLICY IF EXISTS "Authorized roles can view annual_report_items" ON public.annual_report_items;
CREATE POLICY "Authorized roles can view annual_report_items" ON public.annual_report_items FOR SELECT TO authenticated
USING (
  (public.has_role(auth.uid(), 'beneficiary'::app_role) OR public.has_role(auth.uid(), 'waqif'::app_role))
  AND EXISTS (SELECT 1 FROM public.annual_report_status s
               WHERE s.fiscal_year_id = annual_report_items.fiscal_year_id AND s.status = 'published')
);

-- ═══ 6) الشجرة المحاسبية: للناظر والمحاسب فقط ═══
DROP POLICY IF EXISTS "Authorized roles can view account_categories" ON public.account_categories;

-- ═══ 7) المستفيدون: إذن الناظر للمحاسب يُفرض في قاعدة البيانات، والربط بالحساب للناظر فقط ═══
DROP POLICY IF EXISTS "Accountant beneficiaries follow admin permission" ON public.beneficiaries;
CREATE POLICY "Accountant beneficiaries follow admin permission" ON public.beneficiaries
AS RESTRICTIVE FOR ALL TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::app_role) OR NOT public.has_role(auth.uid(), 'accountant'::app_role)
  OR user_id = auth.uid() OR public.accountant_section_allowed('beneficiaries')
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::app_role) OR NOT public.has_role(auth.uid(), 'accountant'::app_role)
  OR public.accountant_section_allowed('beneficiaries')
);

CREATE OR REPLACE FUNCTION public.guard_self_share_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NEW.user_id = auth.uid()
     AND (TG_OP = 'INSERT'
          OR NEW.share_percentage IS DISTINCT FROM OLD.share_percentage
          OR NEW.user_id IS DISTINCT FROM OLD.user_id) THEN
    RAISE EXCEPTION 'لا يجوز ربط سجل مستفيد بحسابك أو تعديل نسبة حصته';
  END IF;
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin'::app_role)
     AND ((TG_OP = 'INSERT' AND COALESCE(NEW.share_percentage,0) <> 0)
          OR (TG_OP = 'UPDATE' AND NEW.share_percentage IS DISTINCT FROM OLD.share_percentage)) THEN
    RAISE EXCEPTION 'تعديل نسب الحصص مقصور على الناظر';
  END IF;
  -- ربط سجل المستفيد بحساب مستخدم أو فكّه: للناظر فقط
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin'::app_role)
     AND ((TG_OP = 'INSERT' AND NEW.user_id IS NOT NULL)
          OR (TG_OP = 'UPDATE' AND NEW.user_id IS DISTINCT FROM OLD.user_id)) THEN
    RAISE EXCEPTION 'ربط المستفيد بحساب مستخدم مقصور على الناظر';
  END IF;
  RETURN NEW;
END $$;

-- ═══ 8) الأشهر المسددة وتخصيص العقود: تتبع إذن العقود، والعقد ثابت بعد الإنشاء ═══
CREATE OR REPLACE FUNCTION public.guard_contract_child_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin'::app_role)
     AND public.has_role(auth.uid(), 'accountant'::app_role)
     AND NOT public.accountant_section_allowed('contracts') THEN
    RAISE EXCEPTION 'إدارة العقود غير متاحة لحسابك';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.contract_id IS DISTINCT FROM OLD.contract_id THEN
    RAISE EXCEPTION 'لا يجوز نقل السجل إلى عقد آخر';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_contract_child_write ON public.tenant_payments;
CREATE TRIGGER trg_guard_contract_child_write BEFORE INSERT OR UPDATE OR DELETE ON public.tenant_payments
  FOR EACH ROW EXECUTE FUNCTION public.guard_contract_child_write();
DROP TRIGGER IF EXISTS trg_guard_contract_child_write ON public.contract_fiscal_allocations;
CREATE TRIGGER trg_guard_contract_child_write BEFORE INSERT OR UPDATE OR DELETE ON public.contract_fiscal_allocations
  FOR EACH ROW EXECUTE FUNCTION public.guard_contract_child_write();

-- ═══ 9) تذاكر الدعم: الإغلاق بعد الحل فقط، ووقت الحل يضعه الخادم ═══
CREATE OR REPLACE FUNCTION public.validate_support_ticket()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.status NOT IN ('open', 'in_progress', 'resolved', 'closed', 'cancelled') THEN
    RAISE EXCEPTION 'حالة التذكرة غير صالحة: %', NEW.status;
  END IF;
  IF NEW.priority NOT IN ('low', 'medium', 'high', 'critical') THEN
    RAISE EXCEPTION 'أولوية التذكرة غير صالحة: %', NEW.priority;
  END IF;
  IF NEW.category NOT IN ('general', 'technical', 'financial', 'billing') THEN
    RAISE EXCEPTION 'تصنيف التذكرة غير صالح: %', NEW.category;
  END IF;
  IF TG_OP = 'INSERT' AND auth.uid() IS NOT NULL
     AND NOT public.has_role(auth.uid(), 'admin'::app_role)
     AND NOT public.has_role(auth.uid(), 'support'::app_role) THEN
    IF NEW.status <> 'open' OR NEW.assigned_to IS NOT NULL OR NEW.resolved_at IS NOT NULL
       OR NEW.resolution_notes IS NOT NULL OR NEW.rating IS NOT NULL OR NEW.rating_comment IS NOT NULL THEN
      RAISE EXCEPTION 'لا يمكن إنشاء تذكرة إلا بحالة مفتوحة ودون حقول المعالجة';
    END IF;
  END IF;
  IF TG_OP = 'UPDATE' AND auth.uid() IS NOT NULL
     AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF OLD.status = 'closed' THEN
        RAISE EXCEPTION 'التذكرة المغلقة لا تُعاد فتحها';
      END IF;
      IF NEW.status = 'closed' AND OLD.status <> 'resolved' THEN
        RAISE EXCEPTION 'لا تُغلق التذكرة قبل حلها';
      END IF;
      NEW.resolved_at := CASE
        WHEN NEW.status = 'resolved' THEN now()
        WHEN NEW.status = 'closed' THEN COALESCE(OLD.resolved_at, now())
        ELSE NULL END;
    ELSE
      NEW.resolved_at := OLD.resolved_at;
    END IF;
  END IF;
  RETURN NEW;
END $$;

-- ═══ 10) التنبيهات: أوقات الرصد يكتبها النظام فقط، والإقرار يُختم من الخادم ═══
CREATE OR REPLACE FUNCTION public.guard_alert_incident_direct_update()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF current_user NOT IN ('authenticated', 'anon') THEN RETURN NEW; END IF;
  IF NEW.status NOT IN ('open', 'acknowledged', 'resolved') THEN
    RAISE EXCEPTION 'حالة التنبيه غير صالحة';
  END IF;
  NEW.rule_code := OLD.rule_code;       NEW.severity := OLD.severity;
  NEW.title := OLD.title;               NEW.summary := OLD.summary;
  NEW.occurrences := OLD.occurrences;   NEW.target_path := OLD.target_path;
  NEW.sample_metadata := OLD.sample_metadata;
  NEW.first_seen_at := OLD.first_seen_at; NEW.last_seen_at := OLD.last_seen_at;
  NEW.notified_at := OLD.notified_at;   NEW.created_at := OLD.created_at;
  NEW.acknowledged_by := OLD.acknowledged_by; NEW.acknowledged_at := OLD.acknowledged_at;
  NEW.resolved_by := OLD.resolved_by;   NEW.resolved_at := OLD.resolved_at;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status = 'acknowledged' THEN
      NEW.acknowledged_by := auth.uid(); NEW.acknowledged_at := now();
    ELSIF NEW.status = 'resolved' THEN
      NEW.resolved_by := auth.uid(); NEW.resolved_at := now();
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_alert_incident_direct_update ON public.alert_incidents;
CREATE TRIGGER trg_guard_alert_incident_direct_update BEFORE UPDATE ON public.alert_incidents
  FOR EACH ROW EXECUTE FUNCTION public.guard_alert_incident_direct_update();

-- ═══ 11) التوزيع: رفض تكرار المستفيد ═══
CREATE OR REPLACE FUNCTION public.execute_distribution(p_account_id uuid, p_distributions jsonb DEFAULT '[]'::jsonb, p_fiscal_year_id uuid DEFAULT NULL::uuid, p_total_distributed numeric DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  dist jsonb;
  v_beneficiary_id uuid;
  v_beneficiary_name text;
  v_beneficiary_user_id uuid;
  v_today date := CURRENT_DATE;
  v_remaining numeric;
  v_cf record;
  v_cf_amount numeric;
  v_with_share int := 0;
  v_with_deficit int := 0;
  v_actual_total numeric;
  v_account_record RECORD;
  v_available_amount numeric;
  v_total_pct numeric;
  v_ben_record RECORD;
  v_server_share numeric;
  v_server_advances numeric;
  v_server_carryforward numeric;
  v_server_net numeric;
  v_server_deficit numeric;
  v_sum_distributions numeric := 0;
  v_total_deductions numeric;
  -- LRM precomputation
  v_shares jsonb := '{}'::jsonb;
  v_sum_shares numeric := 0;
BEGIN
  IF NOT has_role(auth.uid(), 'admin'::app_role) AND NOT has_role(auth.uid(), 'accountant'::app_role) THEN
    RAISE EXCEPTION 'غير مصرح بتنفيذ التوزيع';
  END IF;

  IF p_fiscal_year_id IS NULL THEN
    RAISE EXCEPTION 'معرف السنة المالية مطلوب لتنفيذ التوزيع';
  END IF;

  -- كل مستفيد يرد مرة واحدة فقط؛ التكرار يضاعف الفروق المرحّلة
  IF (SELECT count(*) <> count(DISTINCT e->>'beneficiary_id')
        FROM jsonb_array_elements(COALESCE(p_distributions, '[]'::jsonb)) e) THEN
    RAISE EXCEPTION 'لا يجوز تكرار المستفيد في قائمة التوزيع';
  END IF;

  PERFORM public.assert_fiscal_year_open(p_fiscal_year_id);

  SELECT * INTO v_account_record FROM accounts WHERE id = p_account_id FOR UPDATE;
  IF v_account_record.id IS NULL THEN
    RAISE EXCEPTION 'الحساب الختامي غير موجود';
  END IF;

  IF v_account_record.fiscal_year_id != p_fiscal_year_id THEN
    RAISE EXCEPTION 'الحساب الختامي لا ينتمي للسنة المالية المحددة';
  END IF;

  v_available_amount := COALESCE(v_account_record.waqf_revenue, 0) - COALESCE(v_account_record.waqf_corpus_manual, 0);

  IF EXISTS (
    SELECT 1 FROM distributions
    WHERE account_id = p_account_id AND fiscal_year_id = p_fiscal_year_id
  ) THEN
    RAISE EXCEPTION 'تم توزيع حصص هذا الحساب مسبقاً';
  END IF;

  SELECT COALESCE(SUM(share_percentage), 0) INTO v_total_pct FROM beneficiaries;

  IF v_total_pct <= 0 THEN
    RAISE EXCEPTION 'لا يوجد مستفيدون بنسب صالحة';
  END IF;

  -- ────────────────────────────────────────────────────────────
  -- D2 FIX — Largest Remainder Method (LRM) precomputation
  -- يطابق src/utils/financial/distribution/distributionCalcPure.ts
  -- يضمن Σshares == v_available_amount بدقة القرش
  -- ────────────────────────────────────────────────────────────
  IF v_available_amount > 0 THEN
    WITH ben_list AS (
      SELECT b.id, COALESCE(b.share_percentage, 0)::numeric AS pct
      FROM beneficiaries b
      WHERE COALESCE(b.share_percentage, 0) > 0
    ),
    raw_shares AS (
      SELECT
        bl.id,
        bl.pct,
        FLOOR((v_available_amount * bl.pct / v_total_pct) * 100) / 100.0 AS floored,
        ((v_available_amount * bl.pct / v_total_pct) * 100)
          - FLOOR((v_available_amount * bl.pct / v_total_pct) * 100) AS remainder_pennies
      FROM ben_list bl
    ),
    sum_floored AS (
      SELECT COALESCE(SUM(floored), 0) AS sf FROM raw_shares
    ),
    pennies_to_distribute AS (
      SELECT GREATEST(0, ROUND((v_available_amount - sf) * 100))::int AS n FROM sum_floored
    ),
    ranked AS (
      SELECT rs.id, rs.floored,
        ROW_NUMBER() OVER (ORDER BY rs.remainder_pennies DESC, rs.id) AS rn
      FROM raw_shares rs
    ),
    final_shares AS (
      SELECT rk.id,
        rk.floored + CASE WHEN rk.rn <= (SELECT n FROM pennies_to_distribute) THEN 0.01 ELSE 0 END AS share
      FROM ranked rk
    )
    SELECT jsonb_object_agg(id::text, share) INTO v_shares FROM final_shares;

    SELECT COALESCE(SUM((value)::numeric), 0) INTO v_sum_shares
    FROM jsonb_each_text(COALESCE(v_shares, '{}'::jsonb));

    IF ABS(v_sum_shares - v_available_amount) > 0.01 THEN
      RAISE EXCEPTION 'LRM فشل: مجموع الحصص (%) لا يطابق المتاح (%)', v_sum_shares, v_available_amount;
    END IF;
  END IF;

  -- ────────────────────────────────────────────────────────────
  -- Main loop — يستخدم الحصص المُحسوبة مسبقاً بدلاً من ROUND البسيط
  -- ────────────────────────────────────────────────────────────
  FOR dist IN SELECT * FROM jsonb_array_elements(p_distributions)
  LOOP
    v_beneficiary_id := (dist->>'beneficiary_id')::uuid;
    v_beneficiary_name := dist->>'beneficiary_name';
    v_beneficiary_user_id := NULLIF(dist->>'beneficiary_user_id', '')::uuid;

    SELECT id, name, share_percentage, user_id
      INTO v_ben_record
      FROM beneficiaries WHERE id = v_beneficiary_id;

    IF v_ben_record.id IS NULL THEN
      RAISE EXCEPTION 'المستفيد % غير موجود في قاعدة البيانات', v_beneficiary_id;
    END IF;

    -- D2 FIX — قراءة الحصة من جدول LRM المُحسوب مسبقاً (بدل ROUND البسيط)
    v_server_share := COALESCE((v_shares->>(v_beneficiary_id::text))::numeric, 0);

    SELECT COALESCE(SUM(amount), 0) INTO v_server_advances
      FROM advance_requests
      WHERE beneficiary_id = v_beneficiary_id
        AND fiscal_year_id = p_fiscal_year_id
        AND status = 'paid';

    SELECT COALESCE(SUM(amount), 0) INTO v_server_carryforward
      FROM advance_carryforward
      WHERE beneficiary_id = v_beneficiary_id
        AND status = 'active';

    v_server_net := v_server_share - v_server_advances - v_server_carryforward;
    v_server_deficit := 0;

    IF v_server_net < 0 THEN
      v_server_deficit := ABS(v_server_net);
      v_server_net := 0;
    END IF;

    v_sum_distributions := v_sum_distributions + v_server_net;

    IF v_server_net > 0 THEN
      INSERT INTO distributions (beneficiary_id, account_id, amount, status, date, fiscal_year_id)
      VALUES (v_beneficiary_id, p_account_id, v_server_net, 'pending', v_today, p_fiscal_year_id);
      v_with_share := v_with_share + 1;
    END IF;

    IF v_server_carryforward > 0 THEN
      v_remaining := LEAST(v_server_carryforward, v_server_share - v_server_advances);
      IF v_remaining > 0 THEN
        FOR v_cf IN
          SELECT id, amount FROM advance_carryforward
          WHERE beneficiary_id = v_beneficiary_id AND status = 'active'
          ORDER BY created_at ASC
          FOR UPDATE
        LOOP
          EXIT WHEN v_remaining <= 0;
          v_cf_amount := v_cf.amount;
          IF v_cf_amount <= v_remaining THEN
            UPDATE advance_carryforward SET status = 'settled' WHERE id = v_cf.id;
            v_remaining := v_remaining - v_cf_amount;
          ELSE
            UPDATE advance_carryforward SET amount = v_cf_amount - v_remaining WHERE id = v_cf.id;
            v_remaining := 0;
          END IF;
        END LOOP;
      END IF;
    END IF;

    IF v_server_deficit > 0 THEN
      INSERT INTO advance_carryforward (beneficiary_id, from_fiscal_year_id, amount, status, notes)
      VALUES (
        v_beneficiary_id, p_fiscal_year_id, v_server_deficit, 'active',
        'ترحيل فرق سُلف من السنة المالية - ' || v_ben_record.name
      );
      v_with_deficit := v_with_deficit + 1;

      IF v_ben_record.user_id IS NOT NULL THEN
        INSERT INTO notifications (user_id, title, message, type, link)
        VALUES (
          v_ben_record.user_id,
          'ترحيل فرق سُلف للسنة القادمة',
          'لم تَكْفِ حصتك لتغطية السُلف والفروق السابقة، فتم ترحيل مبلغ ' || v_server_deficit::text || ' ر.س كفرق إلى السنة المالية القادمة. التفاصيل في صفحة "حصتي من الريع".',
          'warning',
          '/beneficiary/my-share'
        );
      END IF;
    END IF;

    v_total_deductions := v_server_advances + v_server_carryforward;
    IF v_ben_record.user_id IS NOT NULL AND v_total_deductions > 0 AND v_server_deficit = 0 THEN
      IF v_server_net = 0 THEN
        INSERT INTO notifications (user_id, title, message, type, link)
        VALUES (
          v_ben_record.user_id,
          'حصتك الصافية صفر بعد الخصومات',
          'حصتك من الريع (' || v_server_share::text || ' ر.س) تمت تغطيتها بالكامل بـ' ||
            CASE WHEN v_server_advances > 0 THEN ' سُلف مدفوعة (' || v_server_advances::text || ' ر.س)' ELSE '' END ||
            CASE WHEN v_server_advances > 0 AND v_server_carryforward > 0 THEN ' و' ELSE '' END ||
            CASE WHEN v_server_carryforward > 0 THEN ' فروق مرحَّلة (' || v_server_carryforward::text || ' ر.س)' ELSE '' END ||
            '. لا يوجد مبلغ إضافي للصرف هذه السنة. التفاصيل في "حصتي من الريع".',
          'info',
          '/beneficiary/my-share'
        );
      ELSE
        INSERT INTO notifications (user_id, title, message, type, link)
        VALUES (
          v_ben_record.user_id,
          'تم خصم سُلف/فروق من حصتك',
          'تم خصم ' || v_total_deductions::text || ' ر.س من حصتك (' || v_server_share::text || ' ر.س) كتسوية للسُلف والفروق. صافي حصتك: ' || v_server_net::text || ' ر.س. التفاصيل في "حصتي من الريع".',
          'info',
          '/beneficiary/my-share'
        );
      END IF;
    END IF;
  END LOOP;

  -- حارس السلامة: مجموع الصافي لا يتجاوز المتاح + قرش تسامح
  IF v_sum_distributions > v_available_amount + 0.01 THEN
    RAISE EXCEPTION 'إجمالي التوزيعات (%) يتجاوز المبلغ المتاح (%)', v_sum_distributions, v_available_amount;
  END IF;

  SELECT COALESCE(SUM(amount), 0) INTO v_actual_total
    FROM distributions
    WHERE account_id = p_account_id AND fiscal_year_id = p_fiscal_year_id;

  UPDATE accounts SET distributions_amount = v_actual_total WHERE id = p_account_id;

  BEGIN
    PERFORM notify_all_beneficiaries(
      'تم توزيع الحصص',
      'تم توزيع حصص الريع بإجمالي ' || v_actual_total::text || ' ر.س. يرجى مراجعة صفحة "حصتي من الريع".',
      'success',
      '/beneficiary/my-share'
    );
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  RETURN jsonb_build_object(
    'success', true,
    'with_share', v_with_share,
    'with_deficit', v_with_deficit,
    'actual_total', v_actual_total
  );
END;
$function$;
