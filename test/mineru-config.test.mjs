import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const SKILL_DIR = join(ROOT, "skill", "skills", "mineru-latex-ocr");
const SCRIPTS = join(SKILL_DIR, "scripts");
const ENV_CONFIG = join(SCRIPTS, "env_config.py");
const SETUP = join(SCRIPTS, "setup.py");

function findPython() {
  const candidates = process.platform === "win32" ? ["python", "python3", "py"] : ["python3", "python"];
  for (const cmd of candidates) {
    const r = spawnSync(cmd, ["-c", "import sys; print(sys.version_info[0])"], { encoding: "utf8" });
    if (r.status === 0 && r.stdout.trim() === "3") return cmd;
  }
  return null;
}
const PY = findPython();
const skip = PY ? false : "系统没有可用的 python3，跳过 mineru 配置测试";

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name === "__pycache__") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function makeCtx() {
  const dir = mkdtempSync(join(tmpdir(), "paper-forest-mineru-"));
  const home = join(dir, "home");
  const dsh = join(dir, "dsh");
  mkdirSync(home, { recursive: true });
  mkdirSync(dsh, { recursive: true });
  const env = {
    ...process.env,
    DSH_HOME: dsh,
    USERPROFILE: home,
    HOME: home,
    MINERU_CONFIG: "",
    PYTHONDONTWRITEBYTECODE: "1",
    TEST_ROOT: join(dir, "expanded"),
  };
  return { dir, home, dsh, env, configFile: join(dsh, "paper-forest", "mineru-env.json") };
}

function runPy(ctx, args, extraEnv = {}) {
  return spawnSync(PY, args, { encoding: "utf8", env: { ...ctx.env, ...extraEnv } });
}

function show(ctx, extraEnv = {}) {
  const r = runPy(ctx, [ENV_CONFIG, "--show", "--json"], extraEnv);
  let json = null;
  try {
    json = JSON.parse(r.stdout);
  } catch {
    json = null;
  }
  return { ...r, json };
}

function venvPythonPath(root) {
  return process.platform === "win32"
    ? join(root, "venv", "Scripts", "python.exe")
    : join(root, "venv", "bin", "python");
}

function makeInstall(root, { venv = true, mineruJson = true, models = true } = {}) {
  mkdirSync(root, { recursive: true });
  if (venv) {
    const p = venvPythonPath(root);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, "");
  }
  if (mineruJson) writeFileSync(join(root, "mineru.json"), '{"model-source":"modelscope","models-dir":{}}');
  if (models) {
    mkdirSync(join(root, "models", "mineru"), { recursive: true });
    writeFileSync(join(root, "models", "mineru", "weights.bin"), "x");
  }
}

test("插件内 config.json 只保留模型清单模板", () => {
  const tpl = JSON.parse(readFileSync(join(SKILL_DIR, "config.json"), "utf8"));
  assert.equal(tpl.environments, undefined);
  assert.ok(tpl.models && tpl.models.mineru && tpl.models.latex_ocr);
});

test("技能与工具内不再硬编码 .agents 模型安装路径", () => {
  const files = [...walk(SKILL_DIR), join(ROOT, "skill", "scripts", "audit.mjs"), join(ROOT, "skill", "SKILL.md")];
  const legacyPattern = [".agents", "skills", "mineru-latex-ocr"].join("/");
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    assert.ok(!text.includes(legacyPattern), `仍含旧路径: ${file}`);
    assert.ok(!/\.agents[\\/]+(?:skills|tools)/i.test(text), `仍含旧 .agents 安装路径: ${file}`);
  }
});

test("未配置时明确报告未配置，不指向 .agents", { skip }, () => {
  const ctx = makeCtx();
  try {
    const r = show(ctx);
    assert.equal(r.status, 1, r.stderr);
    assert.equal(r.json.configured, false);
    assert.equal(r.json.config_source, "none");
    assert.equal(r.json.config_path, ctx.configFile);
    assert.ok(r.json.problems.some((p) => p.includes("未配置本地模型位置")));
    assert.ok(!r.stdout.includes(".agents"));
  } finally {
    rmSync(ctx.dir, { recursive: true, force: true });
  }
});

test("setup.py --register-only 把已有安装写入用户运行时配置", { skip }, () => {
  const ctx = makeCtx();
  const root = join(ctx.dir, "MinerU");
  makeInstall(root);
  try {
    const before = walk(SKILL_DIR);
    const r = runPy(ctx, [SETUP, "--register-only", "--root", root]);
    assert.equal(r.status, 0, r.stderr + r.stdout);
    assert.ok(existsSync(ctx.configFile));
    const cfg = JSON.parse(readFileSync(ctx.configFile, "utf8"));
    assert.equal(cfg.schema, 1);
    assert.equal(cfg.environments.mineru_root, root);
    assert.equal(cfg.environments.venv_python, venvPythonPath(root));
    assert.equal(cfg.environments.models_dir, join(root, "models"));
    assert.ok(cfg.models && cfg.models.mineru && cfg.models.latex_ocr);
    assert.deepEqual(walk(SKILL_DIR), before, "setup.py 不应向插件技能目录写文件");
    assert.ok(!existsSync(join(SKILL_DIR, "mineru-env.json")));

    const s = show(ctx);
    assert.equal(s.status, 0, JSON.stringify(s.json));
    assert.equal(s.json.ok, true);
    assert.equal(s.json.configured, true);
    assert.equal(s.json.config_source, "user");
    assert.equal(s.json.environments.mineru_root, root);

    const first = readFileSync(ctx.configFile, "utf8");
    const r2 = runPy(ctx, [SETUP, "--register-only", "--root", root]);
    assert.equal(r2.status, 0, r2.stderr + r2.stdout);
    assert.equal(readFileSync(ctx.configFile, "utf8"), first, "重复登记应幂等");
  } finally {
    rmSync(ctx.dir, { recursive: true, force: true });
  }
});

test("登记不完整的安装会列出缺失项并返回 1", { skip }, () => {
  const ctx = makeCtx();
  const root = join(ctx.dir, "EmptyMinerU");
  try {
    const r = runPy(ctx, [SETUP, "--register-only", "--root", root]);
    assert.equal(r.status, 1, r.stderr + r.stdout);
    const s = show(ctx);
    assert.equal(s.status, 1);
    assert.equal(s.json.configured, true);
    assert.ok(s.json.problems.some((p) => p.includes("venv")), JSON.stringify(s.json.problems));
    assert.ok(s.json.problems.some((p) => p.includes("mineru.json")), JSON.stringify(s.json.problems));
    assert.ok(s.json.problems.some((p) => p.includes("模型权重")), JSON.stringify(s.json.problems));
  } finally {
    rmSync(ctx.dir, { recursive: true, force: true });
  }
});

test("配置里的 ~ 与环境变量路径会被展开", { skip }, () => {
  const ctx = makeCtx();
  const custom = join(ctx.dir, "custom.json");
  try {
    writeFileSync(
      custom,
      JSON.stringify({
        environments: {
          mineru_root: "~/MinerU",
          venv_python: process.platform === "win32" ? "%TEST_ROOT%\\venv\\Scripts\\python.exe" : "$TEST_ROOT/venv/bin/python",
          models_dir: "~/MinerU/models",
          mineru_config: "~/MinerU/mineru.json",
          cache_dir: "~/MinerU/cache",
          model_source: "modelscope",
        },
        models: { mineru: { dir: "mineru" }, latex_ocr: { dir: "latex_ocr" } },
      }),
    );
    const s = show(ctx, { MINERU_CONFIG: custom });
    assert.equal(s.json.config_source, "env");
    assert.equal(s.json.config_path, custom);
    assert.equal(s.json.environments.mineru_root, join(ctx.home, "MinerU"));
    assert.equal(s.json.environments.models_dir, join(ctx.home, "MinerU", "models"));
    const expectedVenv = process.platform === "win32"
      ? join(ctx.dir, "expanded", "venv", "Scripts", "python.exe")
      : join(ctx.dir, "expanded", "venv", "bin", "python");
    assert.equal(s.json.environments.venv_python, expectedVenv);
  } finally {
    rmSync(ctx.dir, { recursive: true, force: true });
  }
});

test("MINERU_CONFIG 优先于用户配置；指向不存在文件或非法 JSON 时报错不回退", { skip }, () => {
  const ctx = makeCtx();
  const userRoot = join(ctx.dir, "UserMinerU");
  const customRoot = join(ctx.dir, "CustomMinerU");
  makeInstall(userRoot);
  makeInstall(customRoot);
  try {
    let r = runPy(ctx, [SETUP, "--register-only", "--root", userRoot]);
    assert.equal(r.status, 0, r.stderr + r.stdout);

    const custom = join(ctx.dir, "custom.json");
    writeFileSync(custom, JSON.stringify({ environments: { mineru_root: customRoot } }));
    const s = show(ctx, { MINERU_CONFIG: custom });
    assert.equal(s.json.config_source, "env");
    assert.equal(s.json.environments.mineru_root, customRoot);

    const missing = show(ctx, { MINERU_CONFIG: join(ctx.dir, "nope.json") });
    assert.equal(missing.status, 1);
    assert.ok(missing.json.problems.some((p) => p.includes("MINERU_CONFIG")));

    writeFileSync(ctx.configFile, "{ not json");
    const bad = show(ctx);
    assert.equal(bad.status, 1);
    assert.equal(bad.json.configured, false);
    assert.ok(bad.json.problems.some((p) => p.includes("无法读取配置")), JSON.stringify(bad.json.problems));
  } finally {
    rmSync(ctx.dir, { recursive: true, force: true });
  }
});

test("旧版配置只读回退，--register-only 可迁入用户配置", { skip }, () => {
  const ctx = makeCtx();
  const legacyRoot = join(ctx.dir, "LegacyMinerU");
  const legacyConfig = join(ctx.home, ".agents", "skills", "mineru-latex-ocr", "config.json");
  try {
    makeInstall(legacyRoot);
    mkdirSync(dirname(legacyConfig), { recursive: true });
    writeFileSync(legacyConfig, JSON.stringify({ environments: { mineru_root: legacyRoot } }));

    let s = show(ctx);
    assert.equal(s.status, 0, JSON.stringify(s.json));
    assert.equal(s.json.config_source, "legacy");
    assert.equal(s.json.config_path, legacyConfig);
    assert.equal(s.json.environments.mineru_root, legacyRoot);

    const r = runPy(ctx, [SETUP, "--register-only", "--root", legacyRoot]);
    assert.equal(r.status, 0, r.stderr + r.stdout);
    s = show(ctx);
    assert.equal(s.json.config_source, "user");
    assert.equal(s.json.config_path, ctx.configFile);
    assert.equal(s.json.environments.mineru_root, legacyRoot);
  } finally {
    rmSync(ctx.dir, { recursive: true, force: true });
  }
});
