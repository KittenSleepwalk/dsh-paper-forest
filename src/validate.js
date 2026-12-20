import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { asString, truncate } from "./shared.js";

const SCRIPTS = {
  validate: fileURLToPath(new URL("../skill/scripts/validate.mjs", import.meta.url)),
  mdcheck: fileURLToPath(new URL("../skill/scripts/mdcheck.mjs", import.meta.url)),
};

function runNode(script, args, cwd, timeout) {
  return new Promise((resolve) => {
    if (!existsSync(script)) {
      resolve({ code: 127, stdout: "", stderr: `脚本不存在：${script}` });
      return;
    }
    execFile(
      process.execPath,
      [script, ...args],
      { cwd, timeout, maxBuffer: 12 * 1024 * 1024, windowsHide: true, encoding: "utf8" },
      (error, stdout, stderr) => {
        const code = error ? (typeof error.code === "number" ? error.code : 1) : 0;
        resolve({
          code,
          stdout: asString(stdout),
          stderr: asString(stderr) || (error && !stdout ? error.message : ""),
        });
      },
    );
  });
}

function summarize(run) {
  const text = `${run.stdout}\n${run.stderr}`.trim();
  const lines = text.split(/\r?\n/).filter(Boolean);
  const problems = lines.filter((line) => /ERROR|错误|FAIL|✗|×|missing|缺少|非法|重复/i.test(line));
  return {
    code: run.code,
    ok: run.code === 0,
    summary: truncate(problems.slice(0, 40).join("\n") || lines.slice(-12).join("\n"), 6000),
    output: truncate(text, 12000),
  };
}

export async function runValidation(root, options = {}) {
  const results = [];
  const validateRun = await runNode(SCRIPTS.validate, ["--root", root, "--json"], root, 120000);
  results.push({ name: "validate", ...summarize(validateRun) });
  const mdArgs = ["--root", root, "--json"];
  if (options.fix) mdArgs.push("--fix");
  const mdRun = await runNode(SCRIPTS.mdcheck, mdArgs, root, 120000);
  results.push({ name: "mdcheck", ...summarize(mdRun) });
  return {
    ok: results.every((result) => result.ok),
    root,
    fixed: Boolean(options.fix),
    results,
  };
}
