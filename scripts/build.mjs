// 운영 빌드(`npm run build`). 운영체제에 맞는 Node로 `next build --webpack`을 실행한다(D-032, D-073).
// - 이 개발 PC(Windows): 지금까지 검증한 프로젝트 Node 22(`node-win-x64`, 선택 의존성)를 쓴다.
// - 그 밖(리눅스, Vercel 등): 이 스크립트를 실행한 Node를 쓴다. Node 버전은 package.json `engines`(22.x)를 따른다.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";

const windowsNode = resolve("node_modules/node-win-x64/bin/node.exe");
const node = process.platform === "win32" && existsSync(windowsNode) ? windowsNode : process.execPath;
const nextBin = resolve("node_modules/next/dist/bin/next");

const result = spawnSync(node, [nextBin, "build", "--webpack", ...process.argv.slice(2)], { stdio: "inherit" });
if (result.error) {
  console.error(result.error);
  process.exit(1);
}
process.exit(result.status ?? 1);
