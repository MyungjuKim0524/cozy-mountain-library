"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import PlannerDrawer from "@/components/ui/PlannerDrawer";
import { characters } from "@/components/characters";
import { useLibrarySync } from "@/hooks/useLibrarySync";
import { useAsmrAudio, type AudioTrack } from "@/hooks/useAsmrAudio";
import type { CameraView } from "@/components/three/LibraryCanvas";

const LibraryCanvas = dynamic(() => import("@/components/three/LibraryCanvas"), { ssr: false, loading: () => <div className="absolute inset-0 grid place-items-center bg-[#29231F] text-sm text-[#F7F0E4]">산장에 불을 켜고 있어요…</div> });
type Panel = "planner" | null;
type Phase = "explore" | "focus" | "break";
const tracks: { id: AudioTrack; label: string }[] = [{id:"fire",label:"장작"},{id:"rain",label:"눈비"},{id:"pencil",label:"연필"},{id:"lofi",label:"로파이"}];

export default function CozyLibraryExperience() {
  const library = useLibrarySync(); const audio = useAsmrAudio();
  const [panel,setPanel] = useState<Panel>(null), [phase,setPhase] = useState<Phase>("explore"), [view,setView] = useState<CameraView>("first");
  const [running,setRunning] = useState(false), [seconds,setSeconds] = useState(50*60), [soundOpen,setSoundOpen] = useState(false);
  const endRef = useRef<number|null>(null); const duration = phase === "break" ? 10*60 : 50*60;
  const { notify } = library;
  const finish = useCallback(()=>{ setRunning(false); endRef.current=null; if(phase==="break"){ setPhase("focus"); setSeconds(50*60); return; } notify("집중 완료! 잠깐 쉬어가요."); setPhase("break"); setSeconds(10*60); },[notify,phase]);
  useEffect(()=>{ if(!running)return; const id=window.setInterval(()=>{ const left=Math.max(0,Math.ceil(((endRef.current??Date.now())-Date.now())/1000)); setSeconds(left); if(left===0) finish(); },250); return()=>clearInterval(id); },[finish,running]);
  const toggle = ()=>{ audio.initialize(); if(running){ setRunning(false); if(endRef.current)setSeconds(Math.max(0,Math.ceil((endRef.current-Date.now())/1000))); endRef.current=null; return; } let start=seconds; if(phase==="explore"){ setPhase("focus"); start=50*60; setSeconds(start); } endRef.current=Date.now()+start*1000; setRunning(true); };
  const stop = ()=>{ setRunning(false); endRef.current=null; setPhase("explore"); setSeconds(50*60); };
  const time=`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;
  const scenePhase = phase==="explore"?"idle":phase;
  return <main className={`relative h-dvh w-screen overflow-hidden bg-[#29231F] ${phase}`}>
    <LibraryCanvas view={view} phase={scenePhase} characterId={library.characterId}/>
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(30,24,20,.42)_100%)]"/>
    <header className={`glass absolute left-3 right-3 top-3 z-20 flex h-[58px] items-center justify-between rounded-[20px] px-4 sm:left-5 sm:right-5 ${phase!=="explore"?"opacity-75":""}`}>
      <div><p className="text-[9px] font-bold tracking-[.16em] text-[#F4D68A]">COZY MOUNTAIN LIBRARY</p><h1 className="font-display text-sm font-bold sm:text-base">한겨울 산장 열람실</h1></div>
    </header>
    {phase==="explore"&&<nav className="glass absolute left-3 top-20 z-20 flex flex-col gap-1 rounded-[20px] p-2 sm:left-5" aria-label="도서관 메뉴">
      <button onClick={()=>setPanel("planner")} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs hover:bg-white/10"><span aria-hidden>▣</span><span className="hidden sm:block">플래너</span></button>
    </nav>}
    <div className="glass absolute right-3 top-20 z-20 flex gap-1 rounded-2xl p-1.5 sm:right-5" aria-label="카메라 시점">
      <button className={`rounded-xl px-3 py-2 text-[11px] ${view==="first"?"bg-[#F4D68A] text-[#29231F]":""}`} onClick={()=>setView("first")}>책상</button><button className={`rounded-xl px-3 py-2 text-[11px] ${view==="third"?"bg-[#F4D68A] text-[#29231F]":""}`} onClick={()=>setView("third")}>3인칭</button><button className="rounded-xl px-3 py-2 text-[11px]" onClick={()=>setView("entrance")} aria-label="초기 시점">↺</button>
    </div>
    {phase==="explore"&&<section className="glass absolute bottom-24 left-1/2 z-20 w-[min(92vw,430px)] -translate-x-1/2 rounded-[24px] p-4"><p className="text-xs text-[#B9D3BA]">☕ 다시 만나서 반가워요</p><h2 className="mt-1 font-display text-lg font-bold">오늘은 어떤 공부를 시작할까요?</h2><div className="mt-3 flex gap-2"><button className="button-primary flex-1" onClick={()=>void toggle()}>집중 시작하기</button></div></section>}
    {phase!=="explore"&&<section className="glass absolute bottom-5 left-1/2 z-20 w-[min(94vw,390px)] -translate-x-1/2 rounded-[26px] p-4 text-center"><p className={`text-xs font-bold ${phase==="focus"?"text-[#B9D3BA]":"text-[#EDB58A]"}`}>{phase==="focus"?"집중 중 · 천천히, 내 속도로":"휴식 중 · 잠깐 쉬어가도 괜찮아요"}</p><div className="font-timer my-1 text-5xl font-bold tracking-tight">{time}</div><div className="flex gap-2"><button className="button-primary flex-1" onClick={()=>void toggle()}>{running?"일시정지":seconds<duration?"계속하기":phase==="break"?"휴식 시작":"집중 시작"}</button>{phase==="break"&&<button className="button-secondary flex-1" onClick={()=>{setRunning(false);endRef.current=null;setPhase("focus");setSeconds(50*60);}}>집중으로 복귀</button>}<button className="button-secondary" onClick={stop}>종료</button></div>{phase==="break"&&<div className="mt-3 grid grid-cols-1 gap-2"><button className="button-secondary" onClick={()=>library.notify("어깨를 천천히 세 번 돌려보세요.")}>스트레칭</button></div>}</section>}
    <button className="glass absolute bottom-5 right-5 z-20 grid h-11 w-11 place-items-center rounded-full" onClick={()=>setSoundOpen(v=>!v)} aria-label="환경음 열기">♪</button>
    {soundOpen&&<aside className="paper-texture absolute bottom-20 right-5 z-30 w-56 rounded-2xl p-4 shadow-2xl"><div className="mb-3 flex justify-between"><b className="text-sm">환경음</b><button onClick={()=>setSoundOpen(false)} aria-label="닫기">×</button></div>{tracks.map(t=><label key={t.id} className="mb-3 grid grid-cols-[42px_1fr] items-center gap-2 text-[11px]"><span>{t.label}</span><input aria-label={`${t.label} 음량`} type="range" min="0" max="100" value={audio.volumes[t.id]*100} onChange={e=>{audio.initialize();audio.setVolume(t.id,Number(e.target.value)/100);}}/></label>)}</aside>}
    {phase==="explore"&&<footer className="glass absolute bottom-3 left-1/2 z-20 flex w-[min(94vw,620px)] -translate-x-1/2 gap-1 rounded-2xl p-1.5" aria-label="공부 친구 선택">{characters.map(c=><button key={c.id} title={`${c.name} — 공부 친구 변경`} onClick={()=>void library.updateCharacter(c.id)} className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl p-2 transition ${library.characterId===c.id?"bg-[#F4D68A] text-[#29231F]":"hover:bg-white/10"}`}><span className="h-9 w-9 shrink-0 rounded-full border border-white/30 bg-[url('/references/study-friends.png')] bg-[length:240%_160%] bg-no-repeat" style={{backgroundPosition:c.position}} aria-hidden/><span className="hidden truncate text-[10px] md:block">{c.name}</span></button>)}</footer>}
    {library.message&&<div role="status" className="paper-texture absolute left-1/2 top-24 z-[70] -translate-x-1/2 rounded-full border border-[#D0B892] px-5 py-3 text-xs shadow-xl">{library.message}</div>}
    <PlannerDrawer open={panel==="planner"} onClose={()=>setPanel(null)} todos={library.todos} onAddTodo={library.addTodo} onToggleTodo={library.toggleTodo}/>
  </main>;
}
