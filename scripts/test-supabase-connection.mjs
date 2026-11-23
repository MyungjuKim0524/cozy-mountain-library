import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

// 환경변수 값은 출력하지 않습니다. Next.js와 같은 방식으로 런타임에만 로드합니다.
const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const results = { configuration: false, authService: false, anonymousRls: false, serverDatabase: false };
results.configuration = Boolean(url && publicKey && serverKey && process.env.SESSION_HMAC_SECRET);

if (url && publicKey) {
  try {
    const response = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: publicKey }, signal: AbortSignal.timeout(10_000) });
    results.authService = response.ok;
  } catch { results.authService = false; }
  try {
    const publicClient = createClient(url, publicKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await publicClient.from("profiles").select("id").limit(1);
    results.anonymousRls = Boolean(error);
  } catch { results.anonymousRls = true; }
}

if (url && serverKey) {
  try {
    const client = createClient(url, serverKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await client.from("shop_items").select("id").limit(1);
    results.serverDatabase = !error;
  } catch { results.serverDatabase = false; }
}

for (const [name, passed] of Object.entries(results)) console.log(`${name}: ${passed ? "PASS" : "FAIL"}`);
if (!Object.values(results).every(Boolean)) process.exitCode = 1;
