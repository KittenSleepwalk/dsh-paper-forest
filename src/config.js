import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { isObject, shortError, uniqueStrings } from "./shared.js";

function dshHome() {
  return process.env.DSH_HOME || join(homedir(), ".dsh");
}

export function configFile(ctx) {
  if (process.env.PAPER_FOREST_CONFIG) return process.env.PAPER_FOREST_CONFIG;
  return join(dshHome(), "paper-forest", "config.json");
}

export function readConfig(ctx) {
  const file = configFile(ctx);
  try {
    if (!existsSync(file)) return { libraryRoot: "" };
    const parsed = JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
    return {
      libraryRoot: isObject(parsed) && typeof parsed.libraryRoot === "string" ? parsed.libraryRoot : "",
    };
  } catch (error) {
    return { libraryRoot: "", error: shortError(error) };
  }
}

export function writeConfig(ctx, patch) {
  mkdirSync(dirname(configFile(ctx)), { recursive: true });
  const next = { ...readConfig(ctx), ...patch };
  if (next.error) delete next.error;
  writeFileSync(configFile(ctx), `${JSON.stringify(next, null, 2)}\n`, "utf8");
  return next;
}

export function candidateRoots(ctx) {
  const home = homedir();
  const base = dshHome();
  return uniqueStrings([
    process.env.PAPER_FOREST_ROOT,
    // plugin-managed library first, so a migrated library wins over old G: copies
    join(base, "paper-forest", "library"),
    join(base, "paper2forest"),
    join(base, "paper-forest-library"),
    join(home, "paper2forest"),
    join(home, "Desktop", ".agents", "skills", "paper2forest"),
    join(home, "Documents", "paper2forest"),
    join(process.cwd(), "paper2forest"),
  ]);
}
