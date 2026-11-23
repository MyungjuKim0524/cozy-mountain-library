export function getKoreanAuthError(error: unknown): string {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  if (message.includes("invalid login credentials")) return "이메일 또는 비밀번호가 올바르지 않습니다.";
  if (message.includes("email not confirmed")) return "이메일 인증을 완료한 뒤 로그인해 주세요.";
  if (message.includes("user already registered")) return "이미 가입된 이메일입니다.";
  if (message.includes("password should be")) return "비밀번호 조건을 확인해 주세요.";
  if (message.includes("signup is disabled")) return "현재 신규 회원가입이 비활성화되어 있습니다.";
  if (message.includes("rate limit") || message.includes("over_email_send_rate_limit")) return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";
  if (message.includes("network") || message.includes("fetch")) return "인증 서버에 연결할 수 없습니다. 네트워크를 확인해 주세요.";
  return "인증 요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}
