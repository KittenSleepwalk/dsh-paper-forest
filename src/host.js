import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { createApiHandler } from "./api.js";
import { candidateRoots, configFile, readConfig, writeConfig } from "./config.js";
import { PaperForestStore } from "./store.js";
import { createPaperForestTool } from "./tool.js";
import { PANEL_ID, PLUGIN_NAME, SKILL_NAME, shortError } from "./shared.js";

export const name = PLUGIN_NAME;
export const inject = ["webServer", "skills", "tools"];

const root = fileURLToPath(new URL("..", import.meta.url));
const skillDir = join(root, "skill");
const skillFile = join(skillDir, "SKILL.md");
const scriptsDir = join(skillDir, "scripts");

export function apply(ctx) {
  const config = readConfig(ctx);
  const store = new PaperForestStore({
    getRoot: () => config.libraryRoot,
    log: (message) => {
      try {
        ctx.logger?.info?.(`[paper-forest] ${message}`);
      } catch {
        // Logging must never break the plugin.
      }
    },
  });

  const saveConfig = (patch) => {
    const next = writeConfig(ctx, patch);
    config.libraryRoot = next.libraryRoot;
    return next;
  };

  const handler = createApiHandler({
    store,
    getConfig: () => config,
    saveConfig,
    candidates: candidateRoots(ctx),
    bodyLimit: 64 * 1024,
    log: (message) => {
      try {
        ctx.logger?.warn?.(`[paper-forest] ${message}`);
      } catch {
        // ignore
      }
    },
  });

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: "prefix",
        path: "/paper-forest",
        auth: "required",
        handler,
      }),
    "paper-forest: api routes",
  );

  let skillContent = "";
  try {
    skillContent = readFileSync(skillFile, "utf8");
  } catch (error) {
    skillContent = `# paper2forest\n\n技能文件缺失：${shortError(error)}。请重新安装 ${PLUGIN_NAME}。`;
  }
  ctx.effect(
    () =>
      ctx.skills.register({
        name: SKILL_NAME,
        description:
          "把论文/综述转换成四层知识森林（结构树 + 概念网络 + 原文/中文），写入论文库并用「论文森林」界面浏览。用户说“论文森林 / paper2forest / 把这篇论文做成森林 / 解析这篇 PDF”时使用。",
        whenToUse:
          "需要解析论文 PDF/Markdown、判断研究论文或综述、生成 .pmeta 与骨架/概念文件、翻译中文、校验论文库格式，或在界面中浏览论文森林时。",
        content: skillContent,
        provider: PLUGIN_NAME,
        invocation: { modelInvocable: true, userInvocable: true },
        resourceBase: { kind: "directory", path: skillDir },
      }),
    "paper-forest: paper2forest skill",
  );

  const tool = createPaperForestTool(store, {
    skillDir,
    skillFile,
    scriptsDir,
    configFile: configFile(ctx),
  });
  ctx.effect(
    () => ctx.tools.register(tool),
    "paper-forest: paper_forest tool",
  );

  ctx.logger?.info?.(`[paper-forest] ready; library=${config.libraryRoot || "(unconfigured)"}`);
}
