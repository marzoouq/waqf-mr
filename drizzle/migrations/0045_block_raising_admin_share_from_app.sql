-- حصة الناظر: يجوز خفضها من التطبيق ولا يجوز رفعها أو حذف إعدادها منه (منع المنفعة الذاتية)
CREATE OR REPLACE FUNCTION public.guard_share_percentage_settings()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE v numeric; v_old numeric;
BEGIN
  IF NEW.key IN ('admin_share_percentage','waqif_share_percentage') THEN
    BEGIN v := NULLIF(trim(NEW.value),'')::numeric;
    EXCEPTION WHEN others THEN RAISE EXCEPTION 'النسبة يجب أن تكون رقماً'; END;
    IF v IS NULL OR v < 0 OR v > 10 THEN
      RAISE EXCEPTION 'نسبة الناظر أو الواقف يجب أن تكون بين 0 و 10';
    END IF;
  END IF;
  -- current_user يميّز الكتابة المباشرة من المتصفح عن الإجراءات الخادمية
  IF NEW.key = 'admin_share_percentage' AND TG_OP = 'UPDATE'
     AND current_user IN ('authenticated', 'anon') THEN
    BEGIN v_old := COALESCE(NULLIF(trim(OLD.value),'')::numeric, 0);
    EXCEPTION WHEN others THEN v_old := 0; END;
    IF v > v_old THEN
      RAISE EXCEPTION 'لا يمكن رفع حصة الناظر من داخل التطبيق';
    END IF;
  END IF;
  RETURN NEW;
END; $$;

CREATE OR REPLACE FUNCTION public.guard_admin_share_setting_delete()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF OLD.key = 'admin_share_percentage' AND current_user IN ('authenticated', 'anon') THEN
    RAISE EXCEPTION 'لا يمكن حذف إعداد حصة الناظر';
  END IF;
  RETURN OLD;
END; $$;
DROP TRIGGER IF EXISTS trg_guard_admin_share_setting_delete ON public.app_settings;
CREATE TRIGGER trg_guard_admin_share_setting_delete BEFORE DELETE ON public.app_settings
  FOR EACH ROW EXECUTE FUNCTION public.guard_admin_share_setting_delete();