/**
 * 侧栏导航元数据与目标解析（纯函数，不依赖 React，便于单元测试）。
 */

function formatCount(value) {
  return new Intl.NumberFormat("zh-CN").format(Number(value) || 0);
}

export const RAIL_ITEMS = [
  { id: "overview", label: "概览", hint: () => "Overview" },
  { id: "library", label: "论文库", hint: (overview) => `${formatCount(overview?.counts?.papers)} 篇` },
  { id: "writing", label: "论文写作", hint: (_overview, writing) => `${formatCount(writing?.counts?.papers)} 篇` },
  { id: "papers", label: "论文面板", hint: () => "Current" },
  { id: "forest", label: "森林", hint: () => "Forest" },
  { id: "reader", label: "精读", hint: () => "Reader" },
  { id: "graph", label: "概念网络", hint: (overview, writingOverview, area) => `${formatCount((area === "writing" ? writingOverview : overview)?.counts?.concepts)} 概念` },
];

export function resolveRailTarget(id, { papers = [], forestId = "", area = "library" } = {}) {
  const list = Array.isArray(papers) ? papers : [];
  const isWriting = area === "writing";
  const currentPaperId = () => {
    if (forestId && list.some((paper) => paper?.id === forestId)) return forestId;
    return list.find((paper) => paper?.id)?.id || "";
  };
  if (id === "library") return { view: "library" };
  if (id === "writing") return { view: "writing" };
  if (id === "papers") return { view: "papers" };
  if (id === "graph") return { view: "graph" };
  if (id === "reader" || id === "forest") {
    const paperId = currentPaperId();
    if (!paperId) {
      return {
        view: isWriting ? "writing" : "library",
        notice: isWriting ? "论文写作区还没有论文" : "论文库里还没有论文",
      };
    }
    return { view: id, paperId };
  }
  return { view: "overview" };
}
