"use client";
import type { AttendanceResult, Profile } from "@/types/database";
interface Props { open: boolean; mode: "welcome" | "checkout"; profile: Profile; onClose: () => void; onEnter: () => void; onAttendance: () => Promise<AttendanceResult> }
export default function LibrarianDialog({ open, mode, profile, onClose, onEnter, onAttendance }: Props) {
  if (!open) return null;
  return <div className="modal-backdrop"><section className="modal-card max-w-lg" role="dialog" aria-modal="true" aria-labelledby="librarian-title">
    <button className="close-button" onClick={onClose} aria-label="닫기">×</button>
    <div className="mb-5 flex items-center gap-4"><div className="grid h-16 w-16 place-items-center rounded-full border border-amber-300/30 bg-stone-800 text-4xl">🦊</div><div><p className="eyebrow">LIBRARIAN · LUMI</p><h2 id="librarian-title" className="font-serif text-2xl text-amber-50">{mode === "welcome" ? "어서 와요, 기다리고 있었어요." : "오늘도 수고 많았어요."}</h2></div></div>
    <blockquote className="rounded-2xl border border-amber-300/15 bg-amber-950/25 p-4 text-sm leading-7 text-amber-100/90">{mode === "welcome" ? `밖은 춥죠? ${profile.nickname} 님의 자리를 따뜻하게 데워 두었어요. 오늘의 출석 도장을 찍고 천천히 시작해 볼까요?` : "열심히 머문 시간은 한 장의 대출증에 담아 드릴게요. 작은 집중도 모두 소중한 기록이랍니다."}</blockquote>
    <div className="mt-4 rounded-2xl bg-black/20 p-4"><div className="mb-2 flex justify-between text-xs"><span>사서 친밀도</span><b className="text-rose-200">{profile.librarian_affinity} / 70 pt</b></div><div className="h-2 overflow-hidden rounded-full bg-stone-800"><div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-amber-300 transition-all" style={{ width: `${Math.min(100, profile.librarian_affinity / 70 * 100)}%` }} /></div></div>
    <div className="mt-5 flex gap-2">{mode === "welcome" ? <><button className="button-secondary flex-1" onClick={() => void onAttendance()}>📮 출석 도장 찍기</button><button className="button-primary flex-1" onClick={onEnter}>열람실로 이동</button></> : <button className="button-primary w-full" onClick={onClose}>대출증 확인하기</button>}</div>
  </section></div>;
}
