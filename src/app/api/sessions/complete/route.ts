import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { verifySessionToken } from "@/lib/sessionToken";

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL, anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anon) return NextResponse.json({ error: "서버 설정이 완료되지 않았습니다." }, { status: 503 });
    const { data: { user }, error } = await createClient(url, anon, { auth: { persistSession: false } }).auth.getUser(authorization.slice(7));
    if (error || !user) return NextResponse.json({ error: "유효하지 않은 인증입니다." }, { status: 401 });
    const body = await request.json() as { sessionToken?: unknown };
    const payload = typeof body.sessionToken === "string" ? verifySessionToken(body.sessionToken) : null;
    if (!payload || payload.userId !== user.id) return NextResponse.json({ error: "세션 토큰이 유효하지 않습니다." }, { status: 400 });
    const elapsed = Date.now() - payload.startedAt, required = payload.durationMinutes * 60_000;
    if (elapsed < required - 5_000 || elapsed > required + 12 * 60 * 60_000) return NextResponse.json({ error: "실제 집중 시간이 목표 시간과 일치하지 않습니다." }, { status: 409 });
    const earnedAcorns = Math.max(1, Math.floor(payload.durationMinutes / 10) * 2);
    const { data, error: rpcError } = await getSupabaseAdmin().rpc("record_completed_study_session", { p_user_id: user.id, p_subject_id: payload.subjectId, p_duration_minutes: payload.durationMinutes, p_earned_acorns: earnedAcorns });
    if (rpcError) throw rpcError;
    return NextResponse.json({ sessionId: data, earnedAcorns });
  } catch { console.error("세션 완료 처리 중 내부 오류가 발생했습니다."); return NextResponse.json({ error: "세션을 기록하지 못했습니다." }, { status: 500 }); }
}
