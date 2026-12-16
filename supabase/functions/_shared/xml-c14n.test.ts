import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { c14n } from "./xml-c14n.ts";

Deno.test("c14n يوسّع الوسوم المغلقة ذاتياً ويرتب الخصائص", () => {
  assertEquals(c14n('<a  z="1" b="2"/>'), '<a b="2" z="1"></a>');
  assertEquals(c14n("<a ><b/></a>"), "<a><b></b></a>");
});

Deno.test("c14n لا يتعطل أمام وسم ناقص تتبعه مسافات طويلة", () => {
  // حارس انحدار: التعبير القديم كان يتراجع تربيعياً على هذا المدخل
  const hostile = "<root>" + ("<a" + " ".repeat(20000)).repeat(3) + "</root>";
  const started = performance.now();
  c14n(hostile);
  assert(performance.now() - started < 1000, "canonicalization must stay linear");
});
