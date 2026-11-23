"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ConfirmPage() {
  const [status, setStatus] = useState<"checking" | "success" | "error">("checking");
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setStatus("error"); return; }
    const code = new URL(window.location.href).searchParams.get("code");
    if (!code) {
      // Implicit 흐름에서는 URL fragment의 세션을 Supabase 클라이언트가 자동 복원합니다.
      void supabase.auth.getSession().then(({ data }) => setStatus(data.session ? "success" : "error"));
      return;
    }
    void supabase.auth.exchangeCodeForSession(code).then(({ error }) => setStatus(error ? "error" : "success"));
  }, []);
  useEffect(() => { if (status === "success") { const timer = window.setTimeout(() => window.location.replace("/"), 1200); return () => clearTimeout(timer); } }, [status]);
  return <main className="grid min-h-dvh place-items-center bg-[radial-gradient(circle_at_top,#352519,#100d0c_65%)] p-4"><section className="glass w-full max-w-md rounded-3xl p-8 text-center"><div className="text-5xl">{status === "checking" ? "📨" : status === "success" ? "📚" : "🕯️"}</div><h1 className="mt-5 font-serif text-2xl text-amber-50">{status === "checking" ? "회원증을 확인하고 있어요" : status === "success" ? "이메일 인증이 완료됐어요" : "인증 링크를 확인해 주세요"}</h1><p className="mt-3 text-sm leading-6 text-stone-400">{status === "checking" ? "잠시만 기다려 주세요." : status === "success" ? "곧 산장 도서관으로 돌아갑니다." : "링크가 만료되었거나 이미 사용되었을 수 있습니다."}</p>{status === "error" && <Link className="button-primary mt-6 inline-block" href="/">도서관으로 돌아가기</Link>}</section></main>;
}
