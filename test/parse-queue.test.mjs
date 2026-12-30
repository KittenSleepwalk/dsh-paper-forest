import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");

function findPython() {
  const candidates = process.platform === "win32" ? ["python", "python3", "py"] : ["python3", "python"];
  for (const cmd of candidates) {
    const r = spawnSync(cmd, ["-c", "import sys; print(sys.version_info[0])"], { encoding: "utf8" });
    if (r.status === 0 && r.stdout.trim() === "3") return cmd;
  }
  return null;
}

const PY = findPython();
const skip = PY ? false : "系统没有可用的 python3，跳过解析队列测试";

test("解析队列：幂等、会话轮转、结果消费、恢复、就绪标记、setup 锁、缓存合并", { skip }, () => {
  const script = join(HERE, "parse_queue_selftest.py");
  const r = spawnSync(PY, [script], {
    cwd: ROOT,
    encoding: "utf8",
    timeout: 120000,
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
  });
  assert.equal(r.status, 0, `selftest failed\n--- stdout ---\n${r.stdout}\n--- stderr ---\n${r.stderr}`);
});
