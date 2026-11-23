import nextEnv from "@next/env";
import { randomBytes, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const results = { temporaryUser: false, passwordLogin: false, profileTrigger: false, defaultSubjects: false, attendanceRpc: false, sessionRpc: false, postItInsert: false, cleanup: false };

if (!url || !publicKey || !serverKey) {
  for (const name of Object.keys(results)) console.log(`${name}: FAIL`);
  process.exit(1);
}

const admin = createClient(url, serverKey, { auth: { persistSession: false, autoRefreshToken: false } });
const email = `integration-${randomUUID()}@example.invalid`;
const password = `${randomBytes(24).toString("base64url")}Aa1!`;
let userId;

try {
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { nickname: "연동 검증" } });
  if (created.error || !created.data.user) throw new Error("temporary-user");
  userId = created.data.user.id; results.temporaryUser = true;

  const client = createClient(url, publicKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const login = await client.auth.signInWithPassword({ email, password });
  if (login.error || !login.data.session) throw new Error("password-login");
  results.passwordLogin = true;

  const profile = await client.from("profiles").select("id").eq("id", userId).single();
  results.profileTrigger = !profile.error && profile.data?.id === userId;
  const subjects = await client.from("subjects").select("id").eq("user_id", userId);
  results.defaultSubjects = !subjects.error && Boolean(subjects.data?.length);

  const attendance = await client.rpc("claim_daily_attendance");
  results.attendanceRpc = !attendance.error;

  const session = await admin.rpc("record_completed_study_session", { p_user_id: userId, p_subject_id: subjects.data?.[0]?.id ?? null, p_duration_minutes: 50, p_earned_acorns: 10 });
  results.sessionRpc = !session.error;

  const postIt = await client.from("post_its").insert({ author_id: userId, content: "오늘도 차근차근 해내고 있어요!", color_theme: "mint" }).select("id").single();
  results.postItInsert = !postIt.error && Boolean(postIt.data?.id);
  await client.auth.signOut();
} catch {
  // 구체적인 오류나 인증 정보를 출력하지 않고 단계별 결과만 남깁니다.
} finally {
  if (userId) {
    const removed = await admin.auth.admin.deleteUser(userId);
    results.cleanup = !removed.error;
  }
}

for (const [name, passed] of Object.entries(results)) console.log(`${name}: ${passed ? "PASS" : "FAIL"}`);
if (!Object.values(results).every(Boolean)) process.exitCode = 1;
