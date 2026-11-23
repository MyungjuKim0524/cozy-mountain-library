import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { signSessionToken } from "@/lib/sessionToken";

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anon) return NextResponse.json({ error: "서버 설정이 완료되지 않았습니다." }, { status: 503 });
    const { data: { user }, error } = await createClient(url, anon, { auth: { persistSession: false } }).auth.getUser(authorization.slice(7));
    if (error || !user) return NextResponse.json({ error: "유효하지 않은 인증입니다." }, { status: 401 });
    const body = await request.json() as { subjectId?: unknown; durationMinutes?: unknown };
    const durationMinutes = Number(body.durationMinutes);
    const subjectId = typeof body.subjectId === "string" && body.subjectId ? body.subjectId : null;
    if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 180) return NextResponse.json({ error: "집중 시간은 1~180분이어야 합니다." }, { status: 400 });
    const startedAt = Date.now();
    return NextResponse.json({ sessionToken: signSessionToken({ userId: user.id, subjectId, durationMinutes, startedAt, nonce: randomUUID() }), startedAt });
  } catch { console.error("세션 시작 처리 중 내부 오류가 발생했습니다."); return NextResponse.json({ error: "세션을 시작하지 못했습니다." }, { status: 500 }); }
}
