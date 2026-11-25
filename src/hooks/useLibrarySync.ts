"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AttendanceResult, CharacterId, DeskLayout, DeskSlot, PostIt, PostItColor, Profile, ShopItem, StudySession, Subject, Todo, UserItem } from "@/types/database";
import { seoulDateKey } from "@/lib/storage/date";
import { migrateLegacyGuest } from "@/lib/storage/legacy";
import type { TodoItem } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";
import { addTodoItem, setTodoDone, todosForDate } from "@/lib/storage/todos";

const STORAGE_KEY = "cozy-mountain-library-guest-v2";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
const ago = (days: number) => { const date = new Date(); date.setDate(date.getDate() - days); return date.toISOString().slice(0, 10); };

const guestSubjects: Subject[] = [
  { id: "guest-cs", user_id: "guest", name: "전공 공부", color_hex: "#f59e0b", is_archived: false, created_at: new Date().toISOString() },
  { id: "guest-code", user_id: "guest", name: "코딩 & 실습", color_hex: "#34d399", is_archived: false, created_at: new Date().toISOString() },
  { id: "guest-read", user_id: "guest", name: "독서", color_hex: "#a78bfa", is_archived: false, created_at: new Date().toISOString() },
];
const guestShop: ShopItem[] = [
  { id: "lamp_green", name: "클래식 초록 스탠드", description: "오래된 열람실의 포근한 초록빛", slot_type: "lamp", price_acorns: 0, is_librarian_gift: false, required_affinity: 0, model_key: "lamp_green" },
  { id: "lamp_amber", name: "호박빛 스탠드", description: "한겨울 벽난로 같은 따뜻한 빛", slot_type: "lamp", price_acorns: 80, is_librarian_gift: false, required_affinity: 0, model_key: "lamp_amber" },
  { id: "mug_cocoa", name: "마시멜로 코코아", description: "모락모락 김이 나는 달콤한 머그", slot_type: "slot_left", price_acorns: 50, is_librarian_gift: false, required_affinity: 0, model_key: "mug_cocoa" },
  { id: "plant_succulent", name: "화분 미니 다육이", description: "책상 위에 놓는 작은 초록 친구", slot_type: "slot_right", price_acorns: 60, is_librarian_gift: false, required_affinity: 0, model_key: "plant_succulent" },
  { id: "book_stack_mini", name: "가죽 장정 책더미", description: "지적인 분위기의 미니 책 세트", slot_type: "slot_right", price_acorns: 90, is_librarian_gift: false, required_affinity: 0, model_key: "book_stack_mini" },
  { id: "gift_latte_bear", name: "곰돌이 라테", description: "사서 친밀도 30점 기념 선물", slot_type: "slot_left", price_acorns: 0, is_librarian_gift: true, required_affinity: 30, model_key: "gift_latte_bear" },
  { id: "gift_snowglobe", name: "산장 스노볼", description: "사서 친밀도 70점 기념 선물", slot_type: "slot_right", price_acorns: 0, is_librarian_gift: true, required_affinity: 70, model_key: "gift_snowglobe" },
];
interface LibraryState { profile: Profile; subjects: Subject[]; todos: Todo[]; sessions: StudySession[]; shopItems: ShopItem[]; userItems: UserItem[]; postIts: PostIt[] }
function initialState(): LibraryState {
  const now = new Date().toISOString();
  return {
    profile: { id: "guest", nickname: "산장 방문자", character_id: "beige-dog", today_goal: "따뜻하게, 한 걸음씩", invite_code: "GUEST", acorns: 120, streak_days: 2, last_attendance_date: null, librarian_affinity: 20, desk_layout: { lamp: "lamp_green", slot_left: null, slot_right: null }, created_at: now, updated_at: now },
    subjects: guestSubjects,
    todos: [],
    sessions: [0, 1, 2, 4, 6, 8, 10, 13].map((d, i) => ({ id: uid(), user_id: "guest", subject_id: guestSubjects[i % 3].id, duration_minutes: [50, 100, 30][i % 3], earned_acorns: 10, study_date: ago(d), created_at: now })),
    shopItems: guestShop, userItems: [{ id: uid(), user_id: "guest", item_id: "lamp_green", acquired_at: now }],
    postIts: ["오늘의 작은 집중이 내일의 나를 만들어요.", "잠깐 쉬어도 괜찮아요. 같이 천천히 가요!", "여기까지 온 것만으로도 멋져요 ✨"].map((content, i) => ({ id: uid(), content, color_theme: (["yellow", "mint", "pink"] as PostItColor[])[i], written_date: ago(i), created_at: now })),
  };
}

/** Guest state has no authoritative history or currency source. */
function normalizeGuestState(value: LibraryState): LibraryState {
  return { ...value, profile: { ...value.profile, id: "guest", acorns: 0 }, sessions: [] };
}

const toGuestTodo = (item: TodoItem, date: string): Todo => ({ id: item.id, user_id: "guest", subject_id: null, title: item.text, is_completed: item.done, target_date: date, completed_at: null, created_at: date });

/** 범위 밖 게스트 기능(출석·상점 등)은 V2-P1-T04에서 지울 때까지 예전 통짜 키에 계속 저장한다. */
function writeLegacyGuest(value: LibraryState) {
  try { getBrowserStorage("local")?.setItem(STORAGE_KEY, JSON.stringify(value)); } catch {}
}

/** 게스트 상태를 읽는다. 캐릭터와 할 일은 새 저장 계층(V2-P1-T03)이 기준이다. */
function loadGuestState(): LibraryState {
  const local = getBrowserStorage("local"), date = seoulDateKey();
  let base = initialState();
  try { const saved = local?.getItem(STORAGE_KEY); if (saved) base = JSON.parse(saved) as LibraryState; } catch {}
  migrateLegacyGuest(local, date);
  const character = readEntry(local, "character"), list = todosForDate(readEntry(local, "todos"), date);
  return normalizeGuestState({ ...base, profile: { ...base.profile, character_id: character ?? base.profile.character_id }, todos: list.items.map((item) => toGuestTodo(item, date)) });
}

export function useLibrarySync() {
  const [state, setState] = useState<LibraryState>(() => normalizeGuestState(initialState())), [guestSessions, setGuestSessions] = useState<StudySession[]>([]), [isGuest, setIsGuest] = useState(true), [loading, setLoading] = useState(true), [message, setMessage] = useState("");
  const notify = useCallback((text: string) => { setMessage(text); window.setTimeout(() => setMessage(""), 2800); }, []);
  const persistGuest = useCallback((next: LibraryState) => { const clean = normalizeGuestState(next); setState(clean); writeLegacyGuest(clean); }, []);

  const refresh = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setState(loadGuestState()); setGuestSessions([]); setIsGuest(true); setLoading(false); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setState(loadGuestState()); setGuestSessions([]); setIsGuest(true); setLoading(false); return; }
    const [profile, subjects, todos, sessions, shopItems, userItems, postIts] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(), supabase.from("subjects").select("*").eq("is_archived", false),
      supabase.from("todos").select("*").order("created_at"), supabase.from("study_sessions").select("*").order("created_at", { ascending: false }),
      supabase.from("shop_items").select("*"), supabase.from("user_items").select("*"),
      supabase.from("post_its").select("id, content, color_theme, written_date, created_at").order("created_at", { ascending: false }).limit(30),
    ]);
    if (profile.data) setState({ profile: profile.data, subjects: subjects.data ?? [], todos: todos.data ?? [], sessions: sessions.data ?? [], shopItems: shopItems.data ?? [], userItems: userItems.data ?? [], postIts: postIts.data ?? [] });
    setGuestSessions([]); setIsGuest(false); setLoading(false);
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const updateGuest = useCallback((change: (old: LibraryState) => LibraryState) => setState((old) => { const next = normalizeGuestState(change(normalizeGuestState(old))); writeLegacyGuest(next); return next; }), []);
  const claimAttendance = useCallback(async (): Promise<AttendanceResult> => {
    if (isGuest) { let result: AttendanceResult = { claimed: false, current_streak: state.profile.streak_days, current_affinity: state.profile.librarian_affinity }; updateGuest((old) => { if (old.profile.last_attendance_date === today()) return old; result = { claimed: true, current_streak: old.profile.streak_days + 1, current_affinity: old.profile.librarian_affinity + 10 }; return { ...old, profile: { ...old.profile, last_attendance_date: today(), streak_days: result.current_streak, librarian_affinity: result.current_affinity } }; }); return result; }
    const { data, error } = await getSupabaseBrowserClient()!.rpc("claim_daily_attendance"); if (error) throw error; await refresh(); return data[0];
  }, [isGuest, refresh, state.profile, updateGuest]);
  const addTodo = useCallback(async (title: string, subjectId: string | null) => { if (isGuest) { const local = getBrowserStorage("local"), date = seoulDateKey(); const list = addTodoItem(readEntry(local, "todos"), date, { id: uid(), text: title, done: false }); writeEntry(local, "todos", list); updateGuest((old) => ({ ...old, todos: list.items.map((item) => toGuestTodo(item, date)) })); } else { const user = (await getSupabaseBrowserClient()!.auth.getUser()).data.user!; await getSupabaseBrowserClient()!.from("todos").insert({ user_id: user.id, title, subject_id: subjectId, target_date: today() }); await refresh(); } }, [isGuest, refresh, updateGuest]);
  const toggleTodo = useCallback(async (id: string, done: boolean) => { if (isGuest) { const local = getBrowserStorage("local"), date = seoulDateKey(); const list = setTodoDone(readEntry(local, "todos"), date, id, done); writeEntry(local, "todos", list); updateGuest((old) => ({ ...old, todos: list.items.map((item) => toGuestTodo(item, date)) })); } else { await getSupabaseBrowserClient()!.from("todos").update({ is_completed: done }).eq("id", id); await refresh(); } }, [isGuest, refresh, updateGuest]);
  const purchaseItem = useCallback(async (itemId: string) => { if (isGuest) { const item = state.shopItems.find((entry) => entry.id === itemId); if (!item || state.profile.acorns < item.price_acorns) throw new Error("도토리가 부족해요."); updateGuest((old) => ({ ...old, profile: { ...old.profile, acorns: old.profile.acorns - item.price_acorns }, userItems: [...old.userItems, { id: uid(), user_id: "guest", item_id: itemId, acquired_at: new Date().toISOString() }] })); } else { const { error } = await getSupabaseBrowserClient()!.rpc("purchase_shop_item", { p_item_id: itemId }); if (error) throw error; await refresh(); } }, [isGuest, refresh, state.profile.acorns, state.shopItems, updateGuest]);
  const equipItem = useCallback(async (slot: DeskSlot, itemId: string | null) => { if (isGuest) updateGuest((old) => ({ ...old, profile: { ...old.profile, desk_layout: { ...old.profile.desk_layout, [slot]: itemId } } })); else { const { error } = await getSupabaseBrowserClient()!.rpc("equip_desk_item", { p_slot: slot, p_item_id: itemId }); if (error) throw error; await refresh(); } }, [isGuest, refresh, updateGuest]);
  const updateCharacter = useCallback(async (characterId: CharacterId) => { if (isGuest) { writeEntry(getBrowserStorage("local"), "character", characterId); updateGuest((old) => ({ ...old, profile: { ...old.profile, character_id: characterId } })); } else { await getSupabaseBrowserClient()!.from("profiles").update({ character_id: characterId }).eq("id", state.profile.id); await refresh(); } }, [isGuest, refresh, state.profile.id, updateGuest]);
  const addGuestSession = useCallback((subjectId: string | null, minutes: number) => {
    const session: StudySession = { id: uid(), user_id: "guest", subject_id: subjectId, duration_minutes: minutes, earned_acorns: 0, study_date: today(), created_at: new Date().toISOString() };
    setGuestSessions((current) => [session, ...current]);
    return 0;
  }, []);
  const addPostIt = useCallback(async (content: string, color: PostItColor) => { if (isGuest) { if (!state.sessions.length) throw new Error("한 세션을 완료한 뒤 작성할 수 있어요."); if (state.postIts.some((p) => p.written_date === today() && p.id.startsWith("guest-written"))) throw new Error("오늘은 이미 쪽지를 남겼어요."); updateGuest((old) => ({ ...old, postIts: [{ id: `guest-written-${uid()}`, content, color_theme: color, written_date: today(), created_at: new Date().toISOString() }, ...old.postIts] })); } else { const session = (await getSupabaseBrowserClient()!.auth.getSession()).data.session; const response = await fetch("/api/post-its", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session!.access_token}` }, body: JSON.stringify({ content, colorTheme: color }) }); const result = await response.json() as { error?: string }; if (!response.ok) throw new Error(result.error); await refresh(); } }, [isGuest, refresh, state.postIts, state.sessions.length, updateGuest]);
  const reportPostIt = useCallback(async (id: string) => { if (isGuest) updateGuest((old) => ({ ...old, postIts: old.postIts.filter((p) => p.id !== id) })); else { const { error } = await getSupabaseBrowserClient()!.rpc("report_post_it", { p_post_it_id: id }); if (error) throw error; await refresh(); } }, [isGuest, refresh, updateGuest]);
  const ownedIds = useMemo(() => new Set(state.userItems.map((item) => item.item_id).concat(state.shopItems.filter((item) => item.is_librarian_gift && item.required_affinity <= state.profile.librarian_affinity).map((item) => item.id))), [state]);
  return { ...state, sessions: isGuest ? guestSessions : state.sessions, isGuest, loading, message, notify, ownedIds, refresh, claimAttendance, addTodo, toggleTodo, purchaseItem, equipItem, updateCharacter, addGuestSession, addPostIt, reportPostIt, persistGuest };
}
