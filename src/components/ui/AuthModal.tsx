"use client";

import { useState } from "react";
import type { AuthResult } from "@/hooks/useAuth";

type View = "login" | "signup" | "reset";
interface Props {
  open: boolean;
  onClose: () => void;
  onSignIn: (email: string, password: string) => Promise<AuthResult>;
  onSignUp: (nickname: string, email: string, password: string) => Promise<AuthResult>;
  onReset: (email: string) => Promise<AuthResult>;
}

export default function AuthModal({ open, onClose, onSignIn, onSignUp, onReset }: Props) {
  const [view, setView] = useState<View>("login");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  if (!open) return null;

  const move = (next: View) => { setView(next); setNotice(null); setPassword(""); setConfirmPassword(""); };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setNotice(null);
    if (view === "signup" && password !== confirmPassword) { setNotice({ tone: "error", text: "비밀번호 확인이 일치하지 않습니다." }); return; }
    if (view === "signup" && nickname.trim().length < 1) { setNotice({ tone: "error", text: "닉네임을 입력해 주세요." }); return; }
    setBusy(true);
    const result = view === "login" ? await onSignIn(email, password) : view === "signup" ? await onSignUp(nickname, email, password) : await onReset(email);
    setBusy(false); setNotice({ tone: result.ok ? "success" : "error", text: result.message });
    if (result.ok && view === "login") window.setTimeout(onClose, 650);
  };

  return <div className="modal-backdrop"><section className="modal-card max-w-md" role="dialog" aria-modal="true" aria-labelledby="auth-title">
    <button className="close-button" onClick={onClose} aria-label="닫기">×</button>
    <p className="eyebrow">MEMBERSHIP DESK</p>
    <h2 id="auth-title" className="modal-title">{view === "login" ? "다시 만났네요" : view === "signup" ? "도서관 회원증 만들기" : "비밀번호 찾기"}</h2>
    <p className="mt-2 text-sm leading-6 text-stone-400">{view === "login" ? "로그인하면 어느 기기에서든 공부 기록을 이어갈 수 있어요." : view === "signup" ? "가입 후 출석, 도토리, 플래너 기록이 안전하게 저장됩니다." : "가입한 이메일로 재설정 링크를 보내 드릴게요."}</p>
    <form className="mt-6 space-y-3" onSubmit={(event) => void submit(event)}>
      {view === "signup" && <label className="block text-xs text-stone-300">닉네임<input className="input mt-1.5 w-full" value={nickname} onChange={(e) => setNickname(e.target.value)} minLength={1} maxLength={20} autoComplete="nickname" required /></label>}
      <label className="block text-xs text-stone-300">이메일<input className="input mt-1.5 w-full" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></label>
      {view !== "reset" && <label className="block text-xs text-stone-300">비밀번호<input className="input mt-1.5 w-full" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} autoComplete={view === "signup" ? "new-password" : "current-password"} required /></label>}
      {view === "signup" && <label className="block text-xs text-stone-300">비밀번호 확인<input className="input mt-1.5 w-full" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={8} autoComplete="new-password" required /></label>}
      {notice && <p role="status" className={`rounded-xl border p-3 text-xs ${notice.tone === "success" ? "border-emerald-400/25 bg-emerald-950/30 text-emerald-200" : "border-rose-400/25 bg-rose-950/30 text-rose-200"}`}>{notice.text}</p>}
      <button className="button-primary w-full" disabled={busy}>{busy ? "처리 중…" : view === "login" ? "로그인" : view === "signup" ? "회원가입" : "재설정 메일 보내기"}</button>
    </form>
    <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-stone-400">{view !== "login" && <button onClick={() => move("login")} className="hover:text-amber-200">로그인으로</button>}{view !== "signup" && <button onClick={() => move("signup")} className="hover:text-amber-200">처음 오셨나요?</button>}{view !== "reset" && <button onClick={() => move("reset")} className="hover:text-amber-200">비밀번호를 잊었어요</button>}</div>
  </section></div>;
}
