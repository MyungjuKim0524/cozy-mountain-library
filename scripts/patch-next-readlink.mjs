import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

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
let patched = 0;
for (const file of targets) {
  const target = resolve(file);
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
