import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useIsMountedRef } from '@/hooks/ui/useIsMountedRef';

describe('useIsMountedRef', () => {
  it('يبقى مفعلاً بعد إعادة تشغيل التأثيرات في StrictMode', () => {
    const { result, unmount } = renderHook(() => useIsMountedRef(), {
      reactStrictMode: true,
    });
    expect(result.current.current).toBe(true);
    unmount();
    expect(result.current.current).toBe(false);
  });
});