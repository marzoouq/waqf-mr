import { supabase } from '@/integrations/supabase/client';

/**
 * Downloads a private storage object through the authenticated, policy-checked
 * endpoint and returns a local blob URL. No bearer link that outlives a
 * permission change is ever created.
 */
export async function getPrivateFileBlobUrl(bucket: string, path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(bucket).download(path);
  if (error || !data) throw error ?? new Error('تعذّر تنزيل الملف');
  const url = URL.createObjectURL(data);
  // تحرير الرابط المحلي بعد مهلة كافية للفتح
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return url;
}
