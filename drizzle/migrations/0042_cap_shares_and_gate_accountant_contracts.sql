CREATE OR REPLACE FUNCTION public.guard_share_percentage_settings()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE v numeric;
BEGIN
  IF NEW.key IN ('admin_share_percentage','waqif_share_percentage') THEN
    BEGIN v := NULLIF(trim(NEW.value),'')::numeric;
    EXCEPTION WHEN others THEN RAISE EXCEPTION 'النسبة يجب أن تكون رقماً'; END;
    IF v IS NULL OR v < 0 OR v > 10 THEN
      RAISE EXCEPTION 'نسبة الناظر أو الواقف يجب أن تكون بين 0 و 10';
    END IF;
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_guard_share_percentage_settings ON public.app_settings;
CREATE TRIGGER trg_guard_share_percentage_settings BEFORE INSERT OR UPDATE ON public.app_settings
FOR EACH ROW EXECUTE FUNCTION public.guard_share_percentage_settings();

CREATE OR REPLACE FUNCTION public.guard_account_shares()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE v_admin_pct numeric; v_waqif_pct numeric; v_base numeric;
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.admin_share IS NOT DISTINCT FROM OLD.admin_share
     AND NEW.waqif_share IS NOT DISTINCT FROM OLD.waqif_share THEN
    RETURN NEW;
  END IF;
  SELECT COALESCE(NULLIF(value,'')::numeric,10) INTO v_admin_pct FROM public.app_settings WHERE key='admin_share_percentage';
  SELECT COALESCE(NULLIF(value,'')::numeric,5) INTO v_waqif_pct FROM public.app_settings WHERE key='waqif_share_percentage';
  v_admin_pct := COALESCE(v_admin_pct,10); v_waqif_pct := COALESCE(v_waqif_pct,5);
  v_base := GREATEST(0, COALESCE(NEW.total_income,0) - COALESCE(NEW.total_expenses,0) - COALESCE(NEW.zakat_amount,0));
  IF (COALESCE(NEW.admin_share,0) <> 0 AND abs(NEW.admin_share - round(v_base*v_admin_pct/100,2)) > 0.01)
     OR (COALESCE(NEW.waqif_share,0) <> 0 AND abs(NEW.waqif_share - round(v_base*v_waqif_pct/100,2)) > 0.01) THEN
    RAISE EXCEPTION 'حصة الناظر أو الواقف لا تطابق النسب المعتمدة';
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_guard_account_shares ON public.accounts;
CREATE TRIGGER trg_guard_account_shares BEFORE INSERT OR UPDATE ON public.accounts
FOR EACH ROW EXECUTE FUNCTION public.guard_account_shares();

CREATE OR REPLACE FUNCTION public.accountant_section_allowed(_section text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT COALESCE((SELECT (value::jsonb -> 'accountant' ->> _section) IS DISTINCT FROM 'false'
                     FROM public.app_settings WHERE key='role_permissions'), true)
     AND COALESCE((SELECT (value::jsonb ->> _section) IS DISTINCT FROM 'false'
                     FROM public.app_settings WHERE key='sections_visibility'), true)
$$;
REVOKE EXECUTE ON FUNCTION public.accountant_section_allowed(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.accountant_section_allowed(text) TO authenticated, service_role;

DROP POLICY IF EXISTS "Accountant contracts follow admin permission" ON public.contracts;
CREATE POLICY "Accountant contracts follow admin permission" ON public.contracts
AS RESTRICTIVE FOR ALL TO authenticated
USING (public.has_role(auth.uid(),'admin'::app_role) OR NOT public.has_role(auth.uid(),'accountant'::app_role) OR public.accountant_section_allowed('contracts'))
WITH CHECK (public.has_role(auth.uid(),'admin'::app_role) OR NOT public.has_role(auth.uid(),'accountant'::app_role) OR public.accountant_section_allowed('contracts'));