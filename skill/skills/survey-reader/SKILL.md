---
name: survey-reader
description: "角色：综述论文解析员。功能：将当前综述以**主树+从树**方式解析，并把选中的被引论文登记、上报给 lead 触发独立解析（不建引用树）。解析综述必须把至少 1 篇被引论文落实为研究论文树（新解析或复用），只建综述自己的树不算完成。触发协议：仅可由路由请求，无用户要求，不可直接启用。"
license: MIT
compatibility: opencode
metadata:
  version: 2.0.0
---

# survey-reader：综述论文 → 森林

启动："当前角色survey-reader，接收Router指令，subagent职责是**将综述论文解析成森林（一棵主树 + 多棵从树，不建引用树）；把选中的被引论文登记并上报 lead；至少选 1 篇被引论文落实为研究论文树（新解析或复用）**。"

> 本文所有 `references/`、`concepts/` 路径都相对 **论文库根目录 `<libraryRoot>`**；技能自身文件（如本文件、校验脚本）在 `<skillDir>` 下，二者不要混用。

## 核心概念

### 森林结构

所有论文（研究论文、综述论文）统一使用 **forest 格式**，由 `.forest.json` 容器 + `trees/` 目录组成。

```
<id>/
├── <id>.forest.json      # 容器
├── agents.json           # 注册表
├── source/               # 原始材料
└── trees/
    ├── master/           # 主树
    │   ├── master.pmeta
    │   └── skeleton/
    ├── c01-xxx/          # 从树（综述分类 / 论文章节）
    │   ├── c01-xxx.pmeta
    │   └── skeleton/
    └── (无引用树：被引论文由 lead 安排按正常研究论文独立解析)
```

共享概念网在项目根目录 `concepts/`，所有论文共用，不在每篇论文内部。

### 标签规范（tag不一定非要来自下表，可根据实际情况新增）

根节点 tag 固定为 `"综述论文"` 。子节点 tag 为两字标签，体现核心属性，如下表（下表可新增更新）：

| tag | 适用场景 |
|-----|---------|
| 背景 | 研究背景、领域现状 |
| 趋势 | 发展方向、演进趋势 |
| 挑战 | 面临的问题、困难 |
| 方法 | 提出的方法、技术 |
| 框架 | 整体架构、系统设计 |
| 层级 | 框架中的层次 |
| 问题 | 具体问题描述 |
| 权衡 | trade-off 分析 |
| 数据 | 数据特征、统计信息 |
| 贡献 | 论文贡献 |
| 摘要 | 摘要内容 |
| 结论 | 结论方向 |
| 公式 | 数学公式 |
| 算法 | 算法描述 |
| 实验 | 实验结果 |
| 概念 | 共享概念节点（固定） |
| 文献 | 引用文献节点（固定） |
| 硬件 | 硬件相关技术 |
| 软件 | 软件相关技术 |

## 解析流程

### 1. 读黄金样例

先读 `references/surveys/S01-FMAgent-Survey/`（综述结构参考）+ `references\surveys\S01-FMAgent-Survey\trees\c01-execution\c01-execution.pmeta`（节点详尽度参考）。目标：各树详尽度 ≥ `c01-execution.pmeta`。

### 2. 定位分类边界

通读全文（或目录/摘要），确定综述分成哪几个分类（aspect），每个分类对应哪几节/几段。这是**构建森林的前提**，分类不合理则后续全错。

### 3. 建主树（综述宏观结构）

主树是综述的**骨架总览**，从森林顶层视角展示综述的完整脉络，不深入各分类细节。

主树 pmeta 的 `id` 固定为 `"master"`，`name` 为 `"综述总览"`。

- **根节点**：论文题目、一句话总结本文工作、论文摘要。
- **大子树**：摘要核心贡献、研究背景、结论方向等，需要足够详尽。这一部分的子树至少要达到第四层节点。
- **小子树**：每个分类从树在主树下的映射小子树，可展开 2-4 个关键点。这一部分子树只需要达到第三层节点。
- **node-links**：每个分类概览节点的 `node-links.ref` 指向对应从树的根节点 id，建立主树↔从树的桥梁。

### 4. 按分类逐树提取

对**每一个**分类，独立执行"像解析一篇论文"的流程：

- 把该分类的原文段落切块 → 提取叶子节点（子章节/方法/机制/技术点）
- 叶子 → 归纳分支 → 该分类根节点一句话
- **节点数量标准**：分类内每出现一个可独立解释的方法/机制/技术（如某分类讲了 8 个方法，就建 8+ 个节点），而非只建 1 个总览节点。
- **文献引用节点**：分类内出现文献引用 `[ref]` 时，创建引用节点（tag: "文献"）作为当前节点的子节点。文献节点包含：论文题目、一句话总结、结论/方法、摘要。
- **概念嵌入**：节点引用的概念，作为该节点的子节点嵌入 pmeta 树中，`node-links.ref` 列出概念 id，概念节点的 `node-links.byref` 反向指回。

### 5. 建共享概念网

综述的**重要概念**（跨分类通用或领域核心）建在**顶层 `concepts/`** 共享目录，每个概念一个 `.md` 文件。概念完整度与论文相当（10+ 个）。

在 pmeta 树中，概念节点作为引用它的骨架节点的子节点嵌入，通过 `node-links` 建立引用关系。

在 知识图谱 中，概念节点作为图谱的骨干节点，通过元数据markdown中frontmatter的links进行概念之间关联的表述。

### 6. 跨树引用

若 A 分类的节点需要引用 B 分类的概念/内容：
- 概念引用：`node-links.ref` 列出目标概念 id
- 结构引用：`node-links.ref` 列出目标树的 skeleton 节点 id

### 7. 被引论文登记、选择与上报（不建引用树）

- **登记（只登记，不建树）**：综述解析时把候选被引论文写进 `agents.json` 的 `children`（`role:"reference"`）：至少含 `name`（`ref-<缩写>`）、`subagent:"research-reader"`、`source`（arXiv/DOI/URL）、`confidence`（高置信度，综述 L1 门槛 60）、`depth`（`≤2`）；综述每个分类至少登记 2 篇被引论文。**不得**创建 `trees/ref-<缩写>/`、`trees/refs/`、汇总引用树，也不得在 `trees.reference` 里放任何条目（校验脚本会 FAIL）。
- **至少落实 1 篇（选定解析对象）**：综述参考文献解析名额有限；从已登记候选中按重要性**至少选 1 篇**要落实的被引论文（至少一篇，不是必须只选一篇，也不是必须全部）。选定后再查论文库去重（按题目 / arXiv/DOI / 短名）：
  - **已在库** → 直接复用，不解析、不请求解析，只保留登记；综述页会自动挂出 `<研究论文 id 后缀>论文` 标签。
  - **不在库** → 按下面格式上报，由 lead 安排按 research-reader 正常流程独立解析成研究论文（进入研究论文菜单）。
- **查库不是前置门槛**：不要因为"库内可能没有"就不选、不登记；查库只用于避免重复解析。
- **上报格式**：每篇需解析的被引论文各返回一条（附 source 便于查库）：
  `to lead：<xxx>需要判断是否在论文库中，如果不在开子智能体解析成树`
- **角色规则**：当前是子智能体时不自己开子智能体：先自行查库，不在库的把 `to lead：` 消息返回给 lead；lead 收到后第一步再查库，存在→不做任何操作，不存在→开子智能体解析。综述自身由 lead 直接解析时，由 lead 直接派发。
- **完成标准**：综述解析只建了自己的树、没有任何被引论文落实 → **不算完成**；`validate` 会报"未落实任何被引论文研究树"。交付前确认 `validate` 被引覆盖通过。

`agents.json` 登记示例：

```jsonc
{
  "name": "ref-react",
  "role": "reference",
  "state": "down",
  "subagent": "research-reader",
  "depth": 1,
  "confidence": 95,
  "source": "arXiv:2210.03629",
  "note": "一句话说明为什么选它"
}
```

## 落盘结构

### `.forest.json` 文件结构

```jsonc
{
  "formatVersion": 1,
  "id": "S01-XXX",                    // 综述 id
  "title": "论文标题",
  "tag": "综述论文",
  "summary": "一句话总结",
  "details": {
    "authors": [""],
    "year": 2025,
    "venue": "",
    "lang": "zh",
    "source": "",
    "type": "survey"
  },
  "meta": { "status": "verified" },
  "trees": {
    "master": { "id": "master", "title": "综述总览", "address": "trees/master/master.pmeta" },
    "slave": [
      { "id": "c01-execution", "title": "执行优化", "address": "trees/c01-execution/c01-execution.pmeta" },
      { "id": "c02-resource",  "title": "资源分配", "address": "trees/c02-resource/c02-resource.pmeta" }
    ]
  },
  "edges": []
}
```

不再有引用树：`trees` 只列综述自己的主树与从树（旧数据空 `"reference": []` 允许兼容，非空会被校验拒绝）；每篇综述须按流程第 7 节至少落实 1 篇被引论文研究树（新解析或复用），否则 `validate` 报 FAIL。

### `master.pmeta` 主树文件结构

```jsonc
{
  "formatVersion": 1,
  "id": "master",                      // 节点 id，与目录名一致
  "name": "综述总览",                   // 显示名
  "tag": "综述论文",
  "summary": "一句话总结",
  "address": "references/surveys/xxx/trees/master/skeleton/_root.md",
  "details": {
    "authors": [""],
    "year": 2025,
    "venue": "",
    "source": ""
  },
  "meta": { "status": "verified" },
  "children": [
    {
      "id": "main-background",
      "name": "研究背景",
      "tag": "背景",
      "summary": "一句话",
      "address": "references/surveys/xxx/trees/master/skeleton/main-background.md",
      "node-links": {
        "byref": [],
        "ref": ["concept-foundation-model"]
      },
      "children": [
        {
          "id": "concept-foundation-model",
          "name": "基础模型",
          "tag": "概念",
          "summary": "大规模预训练的AI模型",
          "address": "concepts/concept-foundation-model.md",
          "node-links": {
            "byref": ["main-background"],
            "ref": []
          },
          "children": []
        }
      ]
    }
  ]
}
```

### `c....pmeta` 从树文件结构

```jsonc
{
  "formatVersion": 1,
  "id": "分类id",                      // 节点 id，与目录名一致
  "name": "分类名称",                   // 显示名
  "tag": "分类",
  "summary": "一句话总结",
  "address": "references/surveys/xxx/trees/c01-execution/skeleton/_root.md",
  "details": {
    "authors": [""],
    "year": 2025,
    "venue": "",
    "source": ""
  },
  "meta": { "status": "verified" },
  "children": [
    {
      "id": "main-background",
      "name": "xxx",
      "tag": "xxx",
      "summary": "一句话",
      "address": "references/surveys/xxx/trees/c01-execution/skeleton/main-background.md",
      "node-links": {
        "byref": [],
        "ref": ["concept-xxx"]
      },
      "children": [
        {
          "id": "concept-xxx",
          "name": "conceptxxxs",
          "tag": "概念",
          "summary": "大规模预训练的AI模型",
          "address": "concepts/conceptxxx.md",
          "node-links": {
            "byref": ["main-background"],
            "ref": []
          },
          "children": []
        }
      ]
    }
  ],
  "tree-links": [
    {
      "with": "其他分类",
      "relation": "什么关联"
    },
    ...
  ]
}
```

### id 命名规范

| 类型 | 格式 | 示例 |
|------|------|------|
| 综述容器 | `S<编号>-<缩写>` | `S01-FMAgent-Survey` |
| 主树 | 固定 `master` | `master` |
| 分类从树 | `c<编号>-<分类缩写>` | `c01-execution` |
| 骨架节点 | 由目录名+文件名推导 | `main-background`, `t01-fpga` |
| 概念节点 | `concept-<概念名>` | `concept-foundation-model` |
| 文献节点 | `ref-<引用缩写>` | `ref-flightllm` |

## 共享概念网

- 顶层 `concepts/` 放所有共享概念元数据，**每个概念一个文件**。
- **绝不在每棵子树里复制概念**——子树只建 `skeleton/`，概念统一在顶层。
- 概念节点在 pmeta 树中作为引用它的骨架节点的子节点嵌入，通过 `node-links` 建立双向引用。

## 概念必列：名词即节点（宁多勿漏）

**凡综述/分类树中提到的专业术语或概念名词，即使文中没有展开解释，也必须为它建概念节点、分支列出。**

三级落法：
1. **有引用文献** → 建概念节点，`node-links.ref` 链接文献节点（树内内联 `tag:"文献"` 节点），从引用文献提取定义补全；
2. **有权威词条** → 建概念节点，`wikipedia` 填中英文真实词条 URL；
3. **无可引无可查** → 仍建 stub 节点：一句话 + 注明"文中仅提及未展开，待查"，标 `status: draft` + `confidence: low`。

## 节点元数据标准（非概念节点）

节点元数据保存在当前树目录`skeleton`下，仅当前论文（当前树）可用。每个节点元数据一个 `.md` 文件。

每节点四层齐全（必须）：
- **一句话（≤10 字）**：极简。
- **通俗解释**：类比/比喻 + 为什么需要 + 怎么运作 + 效果，展开成段（2~5 句），让外行能懂。**禁止一句带过。**
- **学术表述**：数学定义/公式/关键参数/代表方法，可复现（公式采用Latex格式、表格采用markdown格式）。
- **原文摘录**：引用原句 + 精确位置 `(Sec x, Para y)`。

每节点无需：

- frontmatter（pmeta里已经写明）

## 概念节点元数据标准

概念节点元数据保存在技能根目录 `concepts/` 下，所有论文共用。每个概念一个 `.md` 文件。

### frontmatter（概念网节点内容、类E-R图）

```yaml
---
id: concept-<概念名>
type: concept
title: <概念名，中英文均可，但必须是概念本身，不能是sub等>
tag: 概念
summary: "≤30字一句话总结"
status: verified
sources:
  - { paper: "论文标题", content: "原文摘录内容 (Sec x, Para y)", path: "references/xxx/source/xxx.md" }
links: 
  - { with: concept-<另一个概念>, relation: "2字简介", detail: "≤30字一句话简述关系" }
---
```

- `id` 固定格式 `concept-<概念名>`
- `type` 固定为 `concept`
- `title` 根据概念本身填写，中英文均可
- `tag` 固定为 `"概念"`
- `sources` 数组记录来源论文的原文摘录，替代正文中的"原文摘录"章节，目录必须是解析后的markdown
- `links`概念网的关联，以当前节点为起点

每节点三层齐全：

- **一句话（≤10 字）**：极简。
- **通俗解释**：类比/比喻 + 为什么需要 + 怎么运作 + 效果，展开成段（2~5 句），让外行能懂。**禁止一句带过。**
- **学术表述**：数学定义/公式/关键参数/代表方法，可复现（公式采用Latex格式、表格采用markdown格式）。

## 内容质量审查（落盘前必查）

### 换行问题
- [ ] 每个小节之间用**单个空行**分隔，无多余空行；
- [ ] 正文段落内**无异常断行**；
- [ ] Markdown 语法正确：`**加粗**`、`` `行内代码` ``、`> 引用`、列表缩进无错位；
- [ ] 公式（`$...$` / LaTeX）前后换行规范。

### 语言问题
- [ ] **语言统一**：正文用 `lang` 指定语言，术语首次出现附英文原名；
- [ ] **术语翻译一致**：同一英文术语全文同一译法；
- [ ] **术语用词规范**：使用标准学术译名，避免机翻黑话（如「多Agent」→「多智能体」「赌博机」→「多臂老虎机」「顺序偏置」→「位置偏置」「令牌」→「词元」「分类学」→「分类体系」「物理知情」→「物理信息」「在策略」→「同策略」）；落盘前运行 `terminology.mjs --fix` 或 `paper_forest validate fix:true` 净化并复查；
- [ ] **术语来源可追溯**：新术语按 概念库 → Wiki百科（跨语言链接核验）→ web_search（海量结果、少数服从多数）查询；用 `paper_forest terminology mode:"lookup" forestId:"<id>"` 把每条途径是否命中写入论文 `.forest.json` 的 `terminology.sources`（未命中/无法连接保持 false 并跳下一途径）；Wiki 等联网失败改用 web_search 时，结果里的 `disclaimer` 说明必须写进交付汇报；
- [ ] **关键词审阅**：用户提到「审阅概念库 / 术语审阅 / 概念来源审查」时运行 `paper_forest terminology mode:"review"`，可信源优先、重点复审无 wikipedia 来源或 draft/low 的概念，再按 `llmReview.instruction` 给出保留/改译结论；
- [ ] 无错别字、无乱码、无 LLM 常见赘语。

## 自查清单（落盘前核对）

- [ ] **每个分类树节点数量达标（≥ 分类内方法数），深度与 R01-AAYN 同等，不是稀少的骨架**
- [ ] **每个分类内无法解释的概念，都主动从其他从树或引用文献提取并补全了解释**
- [ ] **文中提到的每个专业术语/概念名词都已分支列出**
- [ ] 共享概念网 10+ 概念，无重复、无子树内复制
- [ ] 跨树 `node-links` 引用正确
- [ ] `.forest.json` 的 trees 完整
- [ ] `agents.json` 已登记被引论文（每分类≥2）；至少 1 篇被引论文已落实为库内研究论文森林（新解析或复用），其余不在库的已在 `to lead：<xxx>需要判断是否在论文库中，如果不在开子智能体解析成树` 消息中列出；`validate` 的被引覆盖校验通过；未建任何 ref-*/refs 树
- [ ] 节点元数据无乱码（如Î¸ć§ĺśĺąé¨čŽĄçŽč˝Žć°K_lä¸ĺ¨ĺąéäżĄč˝Žć°K_gçćčĄ）
- [ ] 术语体检通过：概念 title/H1 与 pmeta 概念节点名称一致，无翻译黑话残留（`terminology.mjs` 无 FAIL）
- [ ] **内容质量审查已通过**

## 参考
- 综述结构参考: `<libraryRoot>/references/surveys/S01-FMAgent-Survey/`
- 节点详尽度参考: `<libraryRoot>/references/researches/R01-AAYN/`
- 主进程/角色切换: `<skillDir>/SKILL.md`

#### 解析完成后，返回信息，并给出承诺："当前角色survey-reader，**解析已完成**，我保证我解析完成的结果质量是通过智能体内部的每一条内容质量审查，结果提供给Router验收。"
