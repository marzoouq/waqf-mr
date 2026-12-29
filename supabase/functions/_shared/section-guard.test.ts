import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { denyUnlessYearSummaryAllowed } from "./section-guard.ts";

function client(isAdmin: boolean, closed: string[], failRpc = false) {
  const query = {
    select: () => query,
    eq: () => query,
    maybeSingle: () => Promise.resolve({ data: isAdmin ? { role: "admin" } : null, error: null }),
  };
  return {
    from: () => query,
    rpc: (_fn: string, args: Record<string, unknown>) =>
      Promise.resolve(failRpc ? { data: null, error: {} } : { data: !closed.includes(String(args._section)), error: null }),
  };
}

Deno.test("المحاسب يُرفض إذا أغلق الناظر أي قسم من أقسام الملخص", async () => {
  for (const section of ["accounts", "income", "expenses"]) {
    const res = await denyUnlessYearSummaryAllowed(client(false, [section]), "u", {});
    assertEquals(res?.status, 403);
  }
});

Deno.test("المحاسب المأذون والناظر مسموح لهما", async () => {
  assertEquals(await denyUnlessYearSummaryAllowed(client(false, []), "u", {}), null);
  assertEquals(await denyUnlessYearSummaryAllowed(client(true, ["accounts"]), "u", {}), null);
});

Deno.test("تعذر التحقق من الإذن يعني الرفض", async () => {
  assertEquals((await denyUnlessYearSummaryAllowed(client(false, [], true), "u", {}))?.status, 403);
});
