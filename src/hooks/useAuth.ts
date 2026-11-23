"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getKoreanAuthError } from "@/lib/authErrors";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export interface AuthResult { ok: boolean; message: string; needsEmailConfirmation?: boolean }

export function useAuth(onSessionChanged?: () => void | Promise<void>) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setLoading(false); return; }
    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setLoading(false);
      window.setTimeout(() => { void onSessionChanged?.(); }, 0);
    });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, [onSessionChanged]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return { ok: false, message: "Supabase 연결 설정을 확인해 주세요." };
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { ok: false, message: getKoreanAuthError(error) };
    return { ok: true, message: "로그인되었습니다. 따뜻한 자리를 준비했어요." };
  }, []);

  const signUp = useCallback(async (nickname: string, email: string, password: string): Promise<AuthResult> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return { ok: false, message: "Supabase 연결 설정을 확인해 주세요." };
    const redirectTo = `${window.location.origin}/auth/confirm`;
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: redirectTo, data: { nickname: nickname.trim() } },
    });
    if (error) return { ok: false, message: getKoreanAuthError(error) };
    if (!data.session) return { ok: true, needsEmailConfirmation: true, message: "인증 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인해 주세요." };
    return { ok: true, message: "회원가입이 완료되었습니다." };
  }, []);

  const sendPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return { ok: false, message: "Supabase 연결 설정을 확인해 주세요." };
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/auth/reset-password` });
    return error ? { ok: false, message: getKoreanAuthError(error) } : { ok: true, message: "비밀번호 재설정 메일을 보냈습니다." };
  }, []);

  const signOut = useCallback(async (): Promise<AuthResult> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return { ok: true, message: "게스트 모드로 전환했습니다." };
    const { error } = await supabase.auth.signOut();
    return error ? { ok: false, message: getKoreanAuthError(error) } : { ok: true, message: "로그아웃했습니다. 게스트 모드로 전환합니다." };
  }, []);

  return { session, user: session?.user as User | undefined, loading, signIn, signUp, sendPasswordReset, signOut };
}
