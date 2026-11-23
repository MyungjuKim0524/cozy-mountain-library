"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getKoreanAuthError } from "@/lib/authErrors";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [ready, setReady] = useState(false), [password, setPassword] = useState(""), [confirm, setConfirm] = useState(""), [busy, setBusy] = useState(false), [notice, setNotice] = useState("");
  useEffect(() => {
    const supabase = getSupabaseBrowserClient(); if (!supabase) { setNotice("인증 연결 설정을 확인해 주세요."); return; }
    const code = new URL(window.location.href).searchParams.get("code");
    if (code) { void supabase.auth.exchangeCodeForSession(code).then(({ error }) => { if (error) setNotice("재설정 링크가 만료되었거나 유효하지 않습니다."); else setReady(true); }); }
    else { void supabase.auth.getSession().then(({ data }) => { if (data.session) setReady(true); else setNotice("재설정 링크가 만료되었거나 유효하지 않습니다."); }); }
  }, []);
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (password !== confirm) { setNotice("비밀번호 확인이 일치하지 않습니다."); return; } const supabase = getSupabaseBrowserClient(); if (!supabase) return; setBusy(true); const { error } = await supabase.auth.updateUser({ password }); setBusy(false); if (error) { setNotice(getKoreanAuthError(error)); return; } setNotice("비밀번호를 변경했습니다. 새 비밀번호로 로그인해 주세요."); await supabase.auth.signOut(); setReady(false); };
  return <main className="grid min-h-dvh place-items-center bg-[radial-gradient(circle_at_top,#352519,#100d0c_65%)] p-4"><section className="glass w-full max-w-md rounded-3xl p-8"><p className="eyebrow">MEMBERSHIP DESK</p><h1 className="font-serif text-2xl text-amber-50">새 비밀번호 설정</h1>{ready ? <form className="mt-6 space-y-4" onSubmit={(e) => void submit(e)}><label className="block text-xs text-stone-300">새 비밀번호<input className="input mt-1.5 w-full" type="password" minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label><label className="block text-xs text-stone-300">비밀번호 확인<input className="input mt-1.5 w-full" type="password" minLength={8} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required /></label><button className="button-primary w-full" disabled={busy}>{busy ? "변경 중…" : "비밀번호 변경"}</button></form> : <p className="mt-5 text-sm leading-6 text-stone-400">{notice || "재설정 링크를 확인하고 있어요…"}</p>}{notice && ready && <p className="mt-4 rounded-xl bg-white/5 p-3 text-xs text-amber-100">{notice}</p>}{notice && !ready && <Link href="/" className="button-secondary mt-5 inline-block">도서관으로 돌아가기</Link>}</section></main>;
}
