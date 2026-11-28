import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";

// 관리형 Windows 파일시스템은 일반 파일의 readlink에 EINVAL 대신 EISDIR을 반환합니다.
// Next.js 빌드 해시 계산기가 두 반환값을 모두 "심볼릭 링크 아님"으로 처리하도록 보정합니다.
const before = "if (e.code === 'EINVAL') {";
const after = "if (e.code === 'EINVAL' || e.code === 'EISDIR') {";
const targets = [
  "node_modules/next/dist/build/adapter/build-complete.js",
  "node_modules/next/dist/esm/build/adapter/build-complete.js",
  "node_modules/next/dist/build/collect-build-traces.js",
  "node_modules/next/dist/esm/build/collect-build-traces.js",
  "node_modules/next/dist/build/webpack/plugins/next-trace-entrypoints-plugin.js",
  "node_modules/next/dist/esm/build/webpack/plugins/next-trace-entrypoints-plugin.js",
];
// 이 개발 PC(Windows) 파일 시스템 전용 보정이다. 리눅스(Vercel 등)에서는 건드리지 않는다(D-073).
if (process.platform !== "win32") {
  console.log("Next.js readlink 호환 패치: Windows가 아니라 건너뜁니다.");
  process.exit(0);
}
let patched = 0;
for (const file of targets) {
  const target = resolve(file);
  // Next.js 버전이 바뀌어 대상 파일이 없으면 설치·빌드를 막지 않고 건너뛴다.
  if (!existsSync(target)) continue;
  const source = readFileSync(target, "utf8");
  const updated = source
    .replaceAll(before, after)
    .replaceAll("e.code === 'EINVAL' || e.code === 'ENOENT'", "e.code === 'EINVAL' || e.code === 'EISDIR' || e.code === 'ENOENT'");
  if (updated !== source) {
    writeFileSync(target, updated, "utf8");
    patched += 1;
  }
}
console.log(patched ? `Next.js Windows readlink 호환 패치를 ${patched}곳에 적용했습니다.` : "Next.js readlink 호환 패치가 이미 적용되어 있습니다.");
