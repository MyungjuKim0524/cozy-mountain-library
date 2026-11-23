"use client";
import { useEffect } from "react";

interface Props { open: boolean; onYes: () => void; onNo: () => void }

export default function GuestWelcomeDialog({ open, onYes, onNo }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { const key = event.key.toLowerCase(); if (key === "y") onYes(); else if (key === "n" || key === "escape") onNo(); };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [open, onYes, onNo]);
  if (!open) return null;
  return <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/20 p-4 pb-28 backdrop-blur-[1px] sm:items-center sm:pb-4">
    <section className="glass w-full max-w-xl rounded-[28px] border-amber-200/25 p-5 shadow-[0_24px_80px_rgba(0,0,0,.6)] sm:p-7" role="dialog" aria-modal="true" aria-labelledby="guest-welcome-title">
      <div className="flex items-start gap-4"><div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-amber-200/20 bg-amber-100/10 text-3xl">🦊</div><div><p className="eyebrow">LIBRARIAN · LUMI</p><h2 id="guest-welcome-title" className="font-serif text-xl font-bold leading-8 text-amber-50 sm:text-2xl">눈보라를 뚫고 잘 찾아왔어요.</h2></div></div>
      <p className="mt-5 rounded-2xl border border-white/5 bg-black/25 p-4 text-sm leading-7 text-stone-200">로그인을 하면 사서와의 친밀도를 확인할 수 있어요! 로그인하시겠어요?</p>
      <div className="mt-5 grid grid-cols-2 gap-3"><button className="button-primary py-3" onClick={onYes}><span className="mr-2 font-mono">[Y]</span> 로그인하기</button><button className="button-secondary py-3" onClick={onNo}><span className="mr-2 font-mono">[N]</span> 게스트로 입장</button></div>
      <p className="mt-3 text-center text-[11px] text-stone-500">게스트로도 모든 공간을 둘러볼 수 있어요.</p>
    </section>
  </div>;
}
