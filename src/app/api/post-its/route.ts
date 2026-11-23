import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { PostItColor } from "@/types/database";

const blockedWords = ["씨발", "시발", "병신", "개새끼", "죽어", "꺼져"];
const allowedColors: PostItColor[] = ["yellow", "pink", "mint", "cream"];
export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anon) return NextResponse.json({ error: "서버 설정이 완료되지 않았습니다." }, { status: 503 });
    const body = await request.json() as { content?: unknown; colorTheme?: unknown };
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const colorTheme = allowedColors.includes(body.colorTheme as PostItColor) ? body.colorTheme as PostItColor : "yellow";
    if (content.length < 2 || content.length > 50) return NextResponse.json({ error: "응원 문구는 2~50자로 적어 주세요." }, { status: 400 });
    if (blockedWords.some((word) => content.replace(/\s/g, "").includes(word))) return NextResponse.json({ error: "서로를 배려하는 표현으로 바꿔 주세요." }, { status: 400 });
    const client = createClient(url, anon, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } });
    const { data: { user }, error: authError } = await client.auth.getUser(authorization.slice(7));
    if (authError || !user) return NextResponse.json({ error: "유효하지 않은 인증입니다." }, { status: 401 });
    const { data, error } = await client.from("post_its").insert({ author_id: user.id, content, color_theme: colorTheme }).select("id, content, color_theme, written_date, created_at").single();
    if (error) return NextResponse.json({ error: error.code === "23505" ? "오늘은 이미 응원 쪽지를 남겼어요." : "한 세션을 완료한 뒤 작성할 수 있어요." }, { status: 400 });
    return NextResponse.json({ postIt: data });
  } catch { console.error("포스트잇 등록 처리 중 내부 오류가 발생했습니다."); return NextResponse.json({ error: "쪽지를 등록하지 못했습니다." }, { status: 500 }); }
}
