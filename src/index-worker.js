import { parentPort, workerData } from "node:worker_threads";
import { buildLibraryIndex } from "./data.js";
import { runValidation } from "./validate.js";

/**
 * 论文库的“重活”都放 worker 线程：
 * - index：扫描森林文件构建索引
 * - validate：逐棵树校验（读几千个文件）
 * 主线程只收发消息，避免卡住 DSH 与 DeepSeek API 的数据流。
 */
try {
  if (workerData.action === "validate") {
    const result = await runValidation(workerData.root, workerData.options ?? {});
    parentPort?.postMessage({ ok: true, result });
  } else {
    const index = buildLibraryIndex(workerData.root);
    if (index.conceptCatalog instanceof Map) {
      index.conceptCatalog = [...index.conceptCatalog.entries()];
    }
    parentPort?.postMessage({ ok: true, index });
  }
} catch (error) {
  parentPort?.postMessage({ ok: false, error: String(error?.message || error) });
}
