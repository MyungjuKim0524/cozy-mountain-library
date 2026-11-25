"use client";
import { useState } from "react";
import type { TodoItem } from "@/lib/storage/schema";
interface Props { open:boolean; onClose:()=>void; todos:TodoItem[]; onAddTodo:(text:string)=>Promise<void>; onToggleTodo:(id:string,done:boolean)=>Promise<void> }
export default function PlannerDrawer({open,onClose,todos,onAddTodo,onToggleTodo}:Props){
 const [title,setTitle]=useState("");
 if(!open)return null; return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><section className="modal-card paper-texture max-w-[520px]" role="dialog" aria-modal="true" aria-labelledby="planner-title"><button className="close-button" onClick={onClose} aria-label="플래너 닫기">×</button><p className="eyebrow">STUDY ARCHIVE</p><h2 id="planner-title" className="modal-title">오늘의 플래너</h2>
 <div className="mt-5"><div className="space-y-2">{todos.length?todos.map(t=><label key={t.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#66503F]/10 bg-white/60 p-3 text-sm"><input type="checkbox" checked={t.done} onChange={e=>void onToggleTodo(t.id,e.target.checked)}/><span className={t.done?"text-[#8F8177] line-through":""}>{t.text}</span></label>):<p className="rounded-2xl bg-white/50 p-6 text-center text-sm text-[#66503F]">오늘의 첫 할 일을 적어보세요.</p>}</div><form className="mt-3 grid grid-cols-[1fr_auto] gap-2" onSubmit={e=>{e.preventDefault();if(!title.trim())return;void onAddTodo(title.trim());setTitle("");}}><input className="input min-w-0" value={title} maxLength={100} onChange={e=>setTitle(e.target.value)} placeholder="할 일 추가" aria-label="할 일 제목"/><button className="button-primary">추가</button></form></div>
 </section></div>;
}
