---
name: paper-writing
description: "角色：整篇论文撰写员。功能：把论文树/提纲写成整篇论文或补全缺失章节；先过材料缺口门（公式/实验结果/代码/算法设计/思维链），缺料按决策树补或暂停要用户提供；只做写作与实验执行，不做实际科研、不编造。"
license: MIT
compatibility: deepseek harness
metadata:
  version: 1.1.0
---

# paper-writing

启动："当前角色 paper-writer，负责把已有材料写成整篇论文；材料不够时按缺口门处理，不编造任何公式、结果或数据。"

## 何时用

用户要：把论文树/提纲写成整篇论文、生成完整论文、从提纲扩成全文、补全论文章节或缺失部分、改写成可投稿全文。

以下任务不用本技能：

- 单句/单段润色、审校、摘要审阅 → `academic-writing`
- 选题、机制逆向、假设、实验方案设计 → `research-design`
- 把论文/综述解析成结构树与概念网络 → `research-reader` / `survey-reader`（主技能 `paper2forest`）

## 总原则（违反即返工）

1. **论文要用什么补什么**：先盘点这篇论文实际需要的内容，按需盘点缺口，不漫无目的地补，也不扩散到论文不需要的东西。
2. **不编造**：公式、实验数字、实验结果、数据、引用一律不得凭空生成。可用的来源只有：论文树/概念节点/原文摘录、用户提供的代码/公式/算法设计/数据/思维链、实际跑出来的实验结果。
3. **本插件可以帮忙做实验，但不帮忙做实际的科研**：可以设计并执行实验、整理公式与推导的排版、把既有思路写成文字；不得替用户提出新的研究假设、发明方法、编造结果，也不得"顺着写"不存在的结论。
4. **缺口未闭合不得硬写**：缺口没闭合就暂停要用户提供，不拿空占位符充数（占位符只用于登记缺口，见"暂停协议"）。

## 结构参考（写树前必读，与原解析树同形）

写任何写作树（MR*/MS*）之前，先读解析参考样本——只学结构、详尽度与详细页格式，不复制其内容：

| 写作体裁 | 结构参考（森林目录） | 节点详尽度参考（pmeta） | 代表 skeleton（详细页格式） |
| --- | --- | --- | --- |
| 研究论文 | `<libraryRoot>/references/researches/R01-AAYN/` | `trees/master/master.pmeta` | `trees/master/skeleton/main-attention.md`、`main-encoder-decoder.md`（文献节点示例见 `R06-InvocationRefiner/trees/master/skeleton/ref-madaan2023.md`） |
| 综述 | `<libraryRoot>/references/surveys/S01-FMAgent-Survey/` | `trees/c01-execution/c01-execution.pmeta` | `trees/c01-execution/skeleton/t01-fpga.md`、`ref-flightllm.md`，以及 `agents.json` 的 classification / reference 登记 |

读法：`paper_forest` `action:"outline"` / `"read"`（`scope:"library"`）或直接读文件。若库内没有对应参考森林（如 R01-AAYN / S01-FMAgent-Survey 尚未解析），按本文「写作树详细页格式」与主技能 `paper2forest` 的「数据格式」契约执行，并在交付说明里注记参考缺失。

注意：参考样本在论文库里只读；写作只写 `scope:"writing"`，不得把参考样本的内容抄进写作树（证据引用走 `sources` / `path` 指向真实来源）。

## 写作树详细页格式（必须）

新建/更新写作树时，每个结构节点都按解析样本的形态落盘：

1. **森林**（`.forest.json`）：`tag`（研究论文 / 综述论文）、`summary` 一句话、`details{type, authors?, year?, venue?, lang?, source?}` 填全；字段有就写、不编造（未核实写「待查」）。
2. **pmeta**：树 `tag`（研究论文 / 综述论文 / 章节树）、`summary` 一句话；每个节点 `name`、`tag`、`summary` 非空，`summary` 是具体短语（≤40 字），不要重复标题/小节编号；相关概念用 `tag:"概念"`、id `concept-*` 嵌在对应父节点下。
3. **skeleton 文件**（工具写 frontmatter，你写 body）：`write_tree` 会写 `id / type: skeleton / title / tag / summary / status` 及可选的 `confidence / anchor / refs / sources`；正文必须分四层二级标题：
   - `## 一句话`（≤10 字）
   - `## 通俗解释`（2~5 句）
   - `## 学术表述`（方法、公式、流程，可复现）
   - `## 原文摘录`（有库内来源时写摘录与位置；没有来源时写「（写作区自述，无原文摘录）」，禁止编造引文）
   相关概念用 `refs` 填概念 id；来源用 `sources: [{paper, content, path}]`（path 相对 `<libraryRoot>`）；`status` 默认 draft，核对来源后才改 verified。
4. **引用与参考**（两种体裁分开）：
   - 研究论文：在树内建 `tag:"文献"` 节点（id `ref-<短名>`，summary 一句话，正文按 `R06-InvocationRefiner/trees/master/skeleton/ref-madaan2023.md` 的「题目 / 一句话总结 / 结论方法 / 摘要」），`sources` 指向来源森林。
   - 综述：建完树后调用 `paper_forest` `action:"write_refs"`（`scope:"writing"`）在 `agents.json` 登记被引论文：库内已有解析的写 `forestId`（如 `R01-AAYN`，自动带出 name/source，详情页挂「被引论文」tab），未解析的给 `name + source`（不编造）。`refs` 动作可查看 parsed/pending。
5. **概念节点**：用 `write_concept` 写 `sources`（`{paper, content, path}`）与 `links`（with 为已存在 concept id）。
6. **写入后校验**：`paper_forest` `action:"read"`（回传 frontmatter 与正文）逐节点核对，再 `action:"validate", scope:"writing"`；`write_tree` 返回的 `warnings`（缺 `##` 分节、缺四层、summary 与标题相同）必须处理，不得忽略。

旧写作树（无 frontmatter、无分节）不自动迁移：可按上面格式用 `write_node` 逐节点补 frontmatter/分节，或重建。

## 流程

### 1. 取材

先读「结构参考（写树前必读）」里的 R01-AAYN / S01-FMAgent-Survey 样本（`outline` / `read`，`scope:"library"`），再按本文「写作树详细页格式」规划树形。然后用 `paper_forest`：`outline` / `read` / `search` 取结构树节点、概念节点与原文摘录，列出本次要写的小节与每节的 claim。写作规范用 `academic-writing` 的生成约束。

写完的论文/综述森林用 `paper_forest` 的写作动作落入**论文写作区**（`scope:"writing"`，`<libraryRoot>/writing/`），不要写进他人论文库：

- 研究论文用 `write_init`（`kind:"research"`，自动编号 `MR01-...`，带 `summary` 与 `details`）→ `write_tree`（通常 `treeId:"master"`，节点带 `parentId` 构成结构树；每个节点必须有 `tag`/`summary`，骨架带 `refs`/`sources` 等 frontmatter 字段）→ `write_node` 补正文与 frontmatter 字段 → 文献节点用 `tag:"文献"` 写进树；
- 综述用 `write_init`（`kind:"survey"`，自动编号 `MS01-...`）→ 先 `write_tree` 建 `master`，再按章节建从树（自动登记 `agents.json` 分类）→ `write_node`；建树后用 `write_refs` 登记被引论文（库内 `forestId` 或 `name/source`）；
- 概念节点在 `write_tree` 里用 `tag:"概念"`（id 以 `concept-` 开头），概念正文/来源/关联用 `write_concept` 写入 `writing/concepts/`。
- 完成后用 `read`（回传 frontmatter）核对每个节点的 tag/summary/四层分节/refs/sources，再运行 `paper_forest` `action:"validate", scope:"writing"` 校验写作区结构；`write_tree` 的 `warnings` 必须全部处理。

### 2. 缺口清单（按论文需要盘点）

对每个小节/claim，列出它需要的内容类型：

- 公式 / 模型定义 / 推导
- 实验结果 / 数据 / 指标 / 对比
- 图表（图或表的数据、已有图表文件）
- 代码 / 实现细节
- 方法步骤 / 参数设置
- 引用 / 相关工作

逐项标：`有`（写清来源：节点 id / 原文位置 / 用户材料路径）或 `缺`。只登记与论文内容直接相关的缺口。

### 3. 材料缺口门（硬规则）

对每个`缺`项（公式、实验结果、数据等）按顺序判定，**不得跳过**：

```
Q1 有没有代码？
├─ 有代码
│  ├─ 已有实验结果/数据 → 直接用（写清来源与跑出来的数字）
│  └─ 没有实验 → 走"实验执行"：用 research-design 设计实验并完成实验，产出真实结果
└─ 没有代码
   ├─ 请用户提供（代码、公式、算法设计、实验结果任一种）
   │  └─ 用户给了 → 回到 Q1/Q2 重新判定
   └─ 用户暂时给不出 → Q2 有没有公式或算法设计？
      ├─ 有公式/算法 → 做完整性验证（见下）
      │  ├─ 完整 → 按公式/算法补齐论文；需要实验验证则设计并完成实验
      │  └─ 不完整 → 暂停：请用户开新会话补齐后返回代码/公式，不在本会话硬推
      └─ 没有公式/算法 → Q3 查思维链
         ├─ 思维链完整（问题→假设→方法→推导→结论不断裂）→ 根据思维链输出公式/算法，并设计实验、完成实验
         └─ 思维链是断的 → 暂停：要求用户提供代码或公式（二选一，必须；退一步至少算法设计），可同时给实验结果；
                          都没有 → 请用户开新会话把实际科研做完再回来
```

**思维链**指：用户给出的思路记录、会话中可见的推理过程、论文树/笔记/草稿里的推导链。判完整看是否从问题一路推到结论、中间无缺环；缺环即"断"。

**公式/算法完整性验证**（缺一项即不完整）：

- 符号与变量有定义，输入/输出与维度明确
- 适用条件与假设写清
- 与代码或数据对得上（同一符号、同一口径）
- 能推出 claim 里的结果
- 可复算（参数、种子、数据路径齐）

**代码可跑性检查**：入口、依赖、数据、输出路径；缺依赖或缺数据同样算缺口（按上面的决策树处理）。

**实验执行**（有代码、无实验结果时，详见 `research-design`）：写清假设、对照、指标、样本量；在工作区（会话工作区或用户指定目录）运行；记录命令、参数、种子与原始输出；失败或无显著结果如实写，不改数字。

### 4. 暂停协议（门要求用户提供时）

不要继续把缺的内容写下去。给用户一个缺口清单并暂停：

```
【缺口清单】
缺口 1：<类型：公式 / 实验结果 / 代码 / 算法设计>｜所在小节：<…>｜为什么需要：<…>
需要的输入（按优先级）：① 代码 ② 公式或算法设计 ③ 实验结果数据 ④ 思维链
现状：<已查过什么：树里没有 / 原文没有 / 代码缺失 / 思维链断在哪>
请选择：A 提供 <…>；B 开新会话完成后把代码/公式带回来
```

等用户提供后再重跑缺口门，从缺的那项继续，已满足的不重复做。

### 5. 用户补齐后的续接

- 重跑缺口门，逐项转`有`。
- 只补缺口对应的内容，再按现有内容补全其余（论文要用什么补什么）。
- 实验产出写进工作区并登记路径；论文引用时给出来源；公式/算法按学术规范排版（LaTeX），不改变用户给的符号与结论。

### 6. 成文与校验

- 按 `academic-writing` 的生成约束写：claim 带来源、连接词与命题关系一致、术语/人称/时态/语域统一、避免模板腔。
- 中文成句若使用句式函数库流程，先查库选型再 FREE。
- 交付前自查：每个数字/公式/结论都有来源；缺口已闭合或已在暂停清单里；对照论文树节点无遗漏；写作树与解析参考同形（pmeta 节点 tag/summary 齐全、骨架 frontmatter + 四层 `##` 分节、综述 references 已登记）。

## 与其它技能的分工

- `research-design`：实验设计、假设与对照（本技能调用它，不重复定义）。
- `academic-writing`：句子与段落层面的写作规范与审校。
- 本技能负责"整篇论文的取材、缺口门、成文与交付"这条链。
