"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PlannerDrawer from "@/components/ui/PlannerDrawer";
import DeskShopDrawer from "@/components/ui/DeskShopDrawer";
import KindWordsDrawer from "@/components/ui/KindWordsDrawer";
import CheckoutCardModal from "@/components/ui/CheckoutCardModal";
import CozyAuthModal from "@/components/ui/CozyAuthModal";
import { useLibrarySync } from "@/hooks/useLibrarySync";
import { useAuth } from "@/hooks/useAuth";
import { useAsmrAudio, type AudioTrack } from "@/hooks/useAsmrAudio";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { CameraView } from "@/components/three/LibraryCanvas";
import type { CharacterId } from "@/types/database";

const LibraryCanvas = dynamic(() => import("@/components/three/LibraryCanvas"), { ssr: false, loading: () => <div className="absolute inset-0 grid place-items-center bg-[#29231F] text-sm text-[#F7F0E4]">산장에 불을 켜고 있어요…</div> });
type Panel = "planner" | "shop" | "postit" | "card" | null;
type Phase = "explore" | "focus" | "break";
const characters: { id: CharacterId; name: string; position: string }[] = [
  { id:"beige-dog", name:"베이지 댕댕이", position:"12% 12%" }, { id:"dark-cat", name:"밤빛 흑묘", position:"50% 12%" },
  { id:"beanie-wolf", name:"비니 늑대", position:"88% 12%" }, { id:"cream-dog", name:"크림 댕댕이", position:"12% 88%" },
  { id:"white-fox", name:"순백 백여우", position:"50% 88%" }, { id:"cheese-cat", name:"치즈 고양이", position:"88% 88%" },
];
const tracks: { id: AudioTrack; label: string }[] = [{id:"fire",label:"장작"},{id:"rain",label:"눈비"},{id:"pencil",label:"연필"},{id:"lofi",label:"로파이"}];

export default function CozyLibraryExperience() {
  const library = useLibrarySync(); const auth = useAuth(library.refresh); const audio = useAsmrAudio();
  const [panel,setPanel] = useState<Panel>(null), [authOpen,setAuthOpen] = useState(false), [phase,setPhase] = useState<Phase>("explore"), [view,setView] = useState<CameraView>("first");
  const [running,setRunning] = useState(false), [seconds,setSeconds] = useState(50*60), [activeSubject,setActiveSubject] = useState<string|null>(null), [sessionToken,setSessionToken] = useState<string|null>(null), [soundOpen,setSoundOpen] = useState(false), [attendance,setAttendance] = useState<"idle"|"claimed"|"already">("idle");
  const endRef = useRef<number|null>(null); const duration = phase === "break" ? 10*60 : 50*60;
  useEffect(()=>{ if(!activeSubject && library.subjects[0]) setActiveSubject(library.subjects[0].id); },[activeSubject,library.subjects]);
  const todayTodos = useMemo(()=>library.todos.filter(t=>t.target_date===new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul"}).format(new Date())),[library.todos]);
  const finish = useCallback(async()=>{ setRunning(false); endRef.current=null; if(phase==="break"){ setPhase("focus"); setSeconds(50*60); return; } try { let earned=10; if(library.isGuest) earned=library.addGuestSession(activeSubject,50); else { const session=(await getSupabaseBrowserClient()!.auth.getSession()).data.session; const response=await fetch("/api/sessions/complete",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${session!.access_token}`},body:JSON.stringify({sessionToken})}); const data=await response.json() as {error?:string;earnedAcorns?:number}; if(!response.ok) throw new Error(data.error); earned=data.earnedAcorns??10; await library.refresh(); } library.notify(`집중 완료! 도토리 ${earned}개를 받았어요.`); setPhase("break"); setSeconds(10*60); } catch(e){ library.notify(e instanceof Error?e.message:"기록 저장에 실패했어요."); } },[activeSubject,library,phase,sessionToken]);
  useEffect(()=>{ if(!running)return; const id=window.setInterval(()=>{ const left=Math.max(0,Math.ceil(((endRef.current??Date.now())-Date.now())/1000)); setSeconds(left); if(left===0) void finish(); },250); return()=>clearInterval(id); },[finish,running]);
  const toggle = async()=>{ audio.initialize(); if(running){ setRunning(false); if(endRef.current)setSeconds(Math.max(0,Math.ceil((endRef.current-Date.now())/1000))); endRef.current=null; return; } if(phase==="explore"){ setPhase("focus"); setSeconds(50*60); } if((phase==="explore"||phase==="focus") && seconds===50*60 && !library.isGuest){ try { const session=(await getSupabaseBrowserClient()!.auth.getSession()).data.session; const response=await fetch("/api/sessions/start",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${session!.access_token}`},body:JSON.stringify({subjectId:activeSubject,durationMinutes:50})}); const data=await response.json() as {sessionToken?:string;error?:string}; if(!response.ok||!data.sessionToken)throw new Error(data.error); setSessionToken(data.sessionToken); } catch(e){ library.notify(e instanceof Error?e.message:"집중을 시작하지 못했어요."); return; } } endRef.current=Date.now()+seconds*1000; setRunning(true); };
  const stop = ()=>{ setRunning(false); endRef.current=null; setPhase("explore"); setSeconds(50*60); setSessionToken(null); };
  const claim = async()=>{ try{ const result=await library.claimAttendance(); setAttendance(result.claimed?"claimed":"already"); window.setTimeout(()=>setAttendance("idle"),3500); }catch(e){ library.notify(e instanceof Error?e.message:"출석을 확인하지 못했어요."); } };
  const safe=(p:Promise<unknown>,message?:string)=>void p.then(()=>message&&library.notify(message)).catch((e:unknown)=>library.notify(e instanceof Error?e.message:"처리하지 못했어요."));
  const time=`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;
  const scenePhase = phase==="explore"?"idle":phase;
  return <main className={`relative h-dvh w-screen overflow-hidden bg-[#29231F] ${phase}`}>
    <LibraryCanvas view={view} phase={scenePhase} characterId={library.profile.character_id} deskLayout={library.profile.desk_layout}/>
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(30,24,20,.42)_100%)]"/>
    <header className={`glass absolute left-3 right-3 top-3 z-20 flex h-[58px] items-center justify-between rounded-[20px] px-4 sm:left-5 sm:right-5 ${phase!=="explore"?"opacity-75":""}`}>
      <div><p className="text-[9px] font-bold tracking-[.16em] text-[#F4D68A]">COZY MOUNTAIN LIBRARY</p><h1 className="font-display text-sm font-bold sm:text-base">한겨울 산장 열람실</h1></div>
      <div className="flex items-center gap-2 text-xs"><button className="rounded-xl bg-white/10 px-3 py-2" onClick={()=>void claim()} aria-label="출석 보상 받기">● {library.profile.acorns}</button><button className="hidden rounded-xl px-3 py-2 hover:bg-white/10 sm:block" onClick={()=>setAuthOpen(true)}>{auth.user?library.profile.nickname:"로그인"}</button><button className="rounded-xl px-3 py-2 hover:bg-white/10" onClick={()=>{setView("checkout");setPanel("card");}}>퇴실</button></div>
    </header>
    {attendance!=="idle"&&<div role="status" className="paper-texture stamp-in absolute right-5 top-20 z-40 w-64 rounded-2xl border border-[#D0B892] p-4 shadow-xl"><b className="text-sm">{attendance==="claimed"?"오늘의 출석 도장 완료!":"오늘 도장은 이미 찍었어요"}</b><p className="mt-1 text-xs text-[#66503F]">연속 {library.profile.streak_days}일 · 루미 친밀도 {library.profile.librarian_affinity}</p></div>}
    {phase==="explore"&&<nav className="glass absolute left-3 top-20 z-20 flex flex-col gap-1 rounded-[20px] p-2 sm:left-5" aria-label="도서관 메뉴">
      {[["planner","▣","플래너"],["shop","◇","도토리 공방"],["postit","♡","응원 벽"]].map(([id,icon,label])=><button key={id} onClick={()=>setPanel(id as Panel)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs hover:bg-white/10"><span aria-hidden>{icon}</span><span className="hidden sm:block">{label}</span></button>)}
    </nav>}
    <div className="glass absolute right-3 top-20 z-20 flex gap-1 rounded-2xl p-1.5 sm:right-5" aria-label="카메라 시점">
      <button className={`rounded-xl px-3 py-2 text-[11px] ${view==="first"?"bg-[#F4D68A] text-[#29231F]":""}`} onClick={()=>setView("first")}>책상</button><button className={`rounded-xl px-3 py-2 text-[11px] ${view==="third"?"bg-[#F4D68A] text-[#29231F]":""}`} onClick={()=>setView("third")}>3인칭</button><button className="rounded-xl px-3 py-2 text-[11px]" onClick={()=>setView("entrance")} aria-label="초기 시점">↺</button>
    </div>
    {phase==="explore"&&<section className="glass absolute bottom-24 left-1/2 z-20 w-[min(92vw,430px)] -translate-x-1/2 rounded-[24px] p-4"><p className="text-xs text-[#B9D3BA]">☕ 다시 만나서 반가워요</p><h2 className="mt-1 font-display text-lg font-bold">오늘은 어떤 공부를 시작할까요?</h2><div className="mt-3 flex gap-2"><select className="input min-w-0 flex-1" value={activeSubject??""} onChange={e=>setActiveSubject(e.target.value)} aria-label="집중 과목">{library.subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><button className="button-primary flex-[1.5]" onClick={()=>void toggle()}>집중 시작하기</button></div></section>}
    {phase!=="explore"&&<section className="glass absolute bottom-5 left-1/2 z-20 w-[min(94vw,390px)] -translate-x-1/2 rounded-[26px] p-4 text-center"><p className={`text-xs font-bold ${phase==="focus"?"text-[#B9D3BA]":"text-[#EDB58A]"}`}>{phase==="focus"?"집중 중 · 천천히, 내 속도로":"휴식 중 · 잠깐 쉬어가도 괜찮아요"}</p><div className="font-timer my-1 text-5xl font-bold tracking-tight">{time}</div><div className="flex gap-2"><button className="button-primary flex-1" onClick={()=>void toggle()}>{running?"일시정지":seconds<duration?"계속하기":phase==="break"?"휴식 시작":"집중 시작"}</button>{phase==="break"&&<button className="button-secondary flex-1" onClick={()=>{setRunning(false);endRef.current=null;setPhase("focus");setSeconds(50*60);}}>집중으로 복귀</button>}<button className="button-secondary" onClick={stop}>종료</button></div>{phase==="break"&&<div className="mt-3 grid grid-cols-3 gap-2"><button className="button-secondary" onClick={()=>library.notify("어깨를 천천히 세 번 돌려보세요.")}>스트레칭</button><button className="button-secondary" onClick={()=>setPanel("postit")}>응원 벽</button><button className="button-secondary" onClick={()=>setPanel("shop")}>공방</button></div>}</section>}
    <button className="glass absolute bottom-5 right-5 z-20 grid h-11 w-11 place-items-center rounded-full" onClick={()=>setSoundOpen(v=>!v)} aria-label="환경음 열기">♪</button>
    {soundOpen&&<aside className="paper-texture absolute bottom-20 right-5 z-30 w-56 rounded-2xl p-4 shadow-2xl"><div className="mb-3 flex justify-between"><b className="text-sm">환경음</b><button onClick={()=>setSoundOpen(false)} aria-label="닫기">×</button></div>{tracks.map(t=><label key={t.id} className="mb-3 grid grid-cols-[42px_1fr] items-center gap-2 text-[11px]"><span>{t.label}</span><input aria-label={`${t.label} 음량`} type="range" min="0" max="100" value={audio.volumes[t.id]*100} onChange={e=>{audio.initialize();audio.setVolume(t.id,Number(e.target.value)/100);}}/></label>)}</aside>}
    {phase==="explore"&&<footer className="glass absolute bottom-3 left-1/2 z-20 flex w-[min(94vw,620px)] -translate-x-1/2 gap-1 rounded-2xl p-1.5" aria-label="공부 친구 선택">{characters.map(c=><button key={c.id} title={`${c.name} — 공부 친구 변경`} onClick={()=>void library.updateCharacter(c.id)} className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl p-2 transition ${library.profile.character_id===c.id?"bg-[#F4D68A] text-[#29231F]":"hover:bg-white/10"}`}><span className="h-9 w-9 shrink-0 rounded-full border border-white/30 bg-[url('/references/study-friends.png')] bg-[length:240%_160%] bg-no-repeat" style={{backgroundPosition:c.position}} aria-hidden/><span className="hidden truncate text-[10px] md:block">{c.name}</span></button>)}</footer>}
    {library.message&&<div role="status" className="paper-texture absolute left-1/2 top-24 z-[70] -translate-x-1/2 rounded-full border border-[#D0B892] px-5 py-3 text-xs shadow-xl">{library.message}</div>}
    <PlannerDrawer open={panel==="planner"} onClose={()=>setPanel(null)} subjects={library.subjects} todos={todayTodos} sessions={library.sessions} streak={library.profile.streak_days} onAddTodo={library.addTodo} onToggleTodo={library.toggleTodo}/>
    <DeskShopDrawer open={panel==="shop"} onClose={()=>setPanel(null)} profile={library.profile} items={library.shopItems} ownedIds={library.ownedIds} onPurchase={id=>{const p=library.purchaseItem(id);safe(p,"새 소품을 소장했어요!");return p;}} onEquip={(slot,id)=>{const p=library.equipItem(slot,id);safe(p,"책상 배치를 바꿨어요.");return p;}}/>
    <KindWordsDrawer open={panel==="postit"} onClose={()=>setPanel(null)} postIts={library.postIts} onAdd={library.addPostIt} onReport={library.reportPostIt}/>
    <CheckoutCardModal open={panel==="card"} onClose={()=>{setPanel(null);setView("first");}} profile={library.profile} subjects={library.subjects} sessions={library.sessions} todos={library.todos}/>
    <CozyAuthModal open={authOpen} onClose={()=>setAuthOpen(false)} onSignIn={auth.signIn} onSignUp={auth.signUp} onReset={auth.sendPasswordReset}/>
  </main>;
}
