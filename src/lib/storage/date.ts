/** 한국 시간(Asia/Seoul) 기준 `YYYY-MM-DD`. */
export function seoulDateKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(date);
}
