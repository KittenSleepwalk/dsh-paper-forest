# 句式函数：从"点"到"空间"的实验（round 2）

日期：2026-12-14｜语料：R01-AAYN(2017) / R02-SAS(2023) / R08-TIR(2026) / S03-ZH(中文书)，111 句
脚本：`exp-patterns/funcexp.py`（v1 逐 token）、`funcexp2.py`（v2 片段级）、`funcexp3.py`（v3 token 同义归并）、`funcexp4.py`（v4 短语级功能槽）、`algo_extract.py`（算法抽取）

## 1. 单句 → 函数：算法扣词 vs 模型抽取

| 维度 | 算法（功能词表扣实义词） | 模型抽取 |
|---|---|---|
| 骨架序列相似度（107 句均值） | **0.580** | 1.0（基准） |
| 完全一致条数 | **0 / 107** | — |
| 槽位粒度 | 被冠词/介词打断：`Most{A} have an{B}[5,2,35].` | `Most competitive neural sequence transduction models have {A} {B}.` |
| 成本 | ≈0 token，确定性 | 约 3–5 万 token/篇 |
| 主要错误 | NP 内部冠词 `the/a/an/of/and` 被当成 frame 词 | 少量长句合并（confidence<0.7 已标记） |

结论：**纯词表不够**（槽位粒度错），但骨架方向基本对。可行路径是本地句法分析器（spaCy / HanLP）切 NP，再用功能词表定 frame——成本≈0 且确定性；模型只兜底歧义句（<10%）。这条把"抽取"从 3–5 万 token/篇 压到近零，是方案可行的关键前提。

## 2. 查库找相似：同族在真实语料里有多少

- 字面 Jaccard：≥0.8 = **0 对**；≥0.5 = 5 对（0.09%）；最高 0.75
- 结构签名（slot→`<S>` + 动词类归一）：≥0.85 = **0 对**；≥0.75 = 1 对（同篇内 R08-TIR:abstract:03 vs intro:04，0.73）
- 同篇内复用是真实存在的（abstract 与 intro 互抄骨架），跨篇几乎不复用

## 3. 合并的三次失败与一次成功

### v1/v2 结构插值（任意位置随机拼接）→ 语法崩坏

样例输出（真实运行结果）：

> To systematically the proposed structural alignment bias, we introduce, that structural alignment from semantic relevance.
> To study, introduce, that structural alignment from semantic relevance.

原因：逐位置/逐片段选择会把"副词+谓语动词"、"关系从句引导词+从句"拆开。**结构不能插值。**

### v3 token 级同义归并 → 0 对可合并

把 `introduce/propose/construct` 归入 `PROPOSE`、`study/verify/analyze` 归入 `STUDY` 后，这两句仍判"不同骨架"，因为差异在**短语**：
- `systematically study` vs `further verify and analyze`
- `that decouples` vs `designed to decouple`

结论：**泛化不能停在词级，必须上到短语级功能槽。**

### v4 短语级功能槽 → 8 个组合全部语法完整 ✔

合并后骨架：`To <PURPOSE>, we <CONTRIB> {B}, {C} <REL> {D} from {E}.`
- `<PURPOSE>`: `systematically study {A}` / `further verify and analyze {A}`
- `<CONTRIB>`: `introduce` / `construct`
- `<REL>`: `that decouples` / `designed to decouple`

穷举 8 例（节选）：

> To systematically study structural alignment bias, we introduce SABEval, a benchmark that decouples lexical overlap from semantic relevance.
> To further verify and analyze this bias, we construct a dataset, a benchmark designed to decouple lexical overlap from task performance.

**但独立填充暴露了槽间依赖**："SABEval, a dataset"（{C} 应是 {B} 的上位类别）、"a dataset, a dataset"（重复）、{D}/{E} 必须是一对可对立概念。→ 函数的属性参数里必须有**槽间约束**，不只是每个槽的单槽类型。

## 4. 函数对象（实验推出的形状）

```json
{
  "id": "EN-R08-0007",
  "skeleton": "To <PURPOSE>, we <CONTRIB> {B}, {C} <REL> {D} from {E}.",
  "inputs": [
    {"name": "B", "role": "method_object", "type": "name|np"},
    {"name": "C", "role": "hypernym_of_B", "type": "np"}
  ],
  "functional_slots": {
    "PURPOSE": {"options": [{"tpl": "systematically study {A}", "uses": ["A"]},
                            {"tpl": "further verify and analyze {A}", "uses": ["A"]}]},
    "CONTRIB": {"options": ["introduce", "construct"], "verb_class": "PROPOSE"},
    "REL": {"options": ["that decouples", "designed to decouple"]}
  },
  "params": {
    "register": "journal-method", "relation": "none", "frame_verb_class": "propose-claim",
    "dependencies": [
      {"if": {"B": "instance"}, "then": {"C": "hypernym"}},
      {"pair": ["D", "E"], "relation": "contrast-pair"}
    ],
    "variation": {"dims": 3, "space": 8},
    "boundary": {"edit_dist_max": 0.35, "pieces": "observed-only",
                 "reject_if": ["slot_dependency_violated", "dist>tau"]},
    "provenance": [{"paper": "R08-TIR", "sid": "abstract:03", "year": 2026, "ai_risk": "unchecked"},
                   {"paper": "R08-TIR", "sid": "intro:04", "year": 2026, "ai_risk": "unchecked"}]
  }
}
```

## 5. "既随机又不越界"的三层机制

| 层 | 保证什么 | 实现 |
|---|---|---|
| 形式边界 | 输出是某个观测骨架的实例 | 选择集 = 观测片段；不生成未见结构 |
| 语义边界 | 片段之间能搭 | 槽位类型 + **槽间依赖** + 语料共现表 |
| 度量边界 | 不离开族 | 与族内最近观测样例的编辑距离 ≤ τ；超界拒绝采样 |

数学对应（回答"点→线→空间"）：1 例句 = 点（不可变）；2 例句 = 每位置 2 选项 → 2^d 的超立方体；k 例句 → k^d。离散 token 空间没有"加权插值"，可行的是**逐位置取并集**（离散凸组合）。维度 = 有变体的位置数；边界 = 选项集乘积，有限且明确。

## 6. 未解问题

1. **短语槽的自动归纳**：v4 里三条正则只覆盖一个族；规模化要么用句法分析器的 chunk 边界，要么用模型抽一次（族级摊薄成本）。
2. **槽间依赖的获取**：上位/对立/指代关系靠共现统计，111 句远不够；小库只能手工标注。
3. **采样权重**：均匀采样会产生"罕见组合"；应按语料频率加权，但频率低不等于不合法（用户要的多样性可能恰好来自低频组合）。
4. **族规模**：111 句里同骨架只有 1 对；一篇 500+ 句的论文才可能把一个族填到 3–5 例。**库规模是硬前提。**
5. **模型在环的位置**：模型应只做"选选项 + 越界裁判"（输出选项 id 序列，不写句子）——这正是"只预测实义词"的落点，token 消耗可降一个量级。

## 7. 论证链选型实验（chain-exp，2026-12-14）

设计：实义词为节点、带标签有向边组成论证链（两个并列原因 → 共同结果 → 主张），按"边标签 × 节点归类"从 107 条库里检索骨架、纯模板填充，0 次模型调用。脚本与产物：`exp-patterns/chain-exp/`。

| 指标 | 结果 |
|---|---|
| 覆盖率（严格口径） | **0/3 步可填，三步全断链** |
| 覆盖率（放宽：一因一句） | 名义 2/2/2，**全链去重仅 2 条骨架** |
| 语法完整率 | 3/3（100%），但 1 处残留空格、2 句 15 字跨句复现 |
| 逻辑正确率（并列未被写成因果） | **3/3（100%）**；因果禁用词命中 0 |
| 关系保真 | 2/3（某骨架自带"或"把两个来源降格为二选一） |
| 人味（0–3，越高越差） | **模板腔 3 / 结构播报 2 / 连接词堆叠 1 = 6/9**（C 臂 4、B 臂 5） |
| 4-gram 复现率 | 0.111（C 臂 0.008、A0-free 0.000） |

结论：**该假设在"防逻辑错误"上成立，在"可规模化生成"上不成立。**

根因两条（比"槽间依赖"更深）：
1. **slot 标注的是词汇角色（mechanism/limitation），不是修辞角色（并列来源/共同结果）**，所以必然"填得进槽、填不进语义"。
2. **"边标签 → relation 白名单"硬映射自相矛盾**：全库唯一能自然写"A 导致 B"的中文骨架（`S03-ZH:intro:03`）被 parallel 边排除；语义正好是结论句的 `S03-ZH:experiment:04` 因 `function=propose` 被 conclusion 边排除。

对应设计修订（4 条）：
- 槽位增加**修辞角色**维度（parallel-source / common-result / contrast-pair / hypernym / giver / receiver），与词汇角色并存；
- 边标签匹配改为**加权打分**（relation + function + 修辞角色覆盖 + 字面领域无关度），废弃硬白名单；
- 并列可由**两个同族分句**承担（"一因一句"），但必须加"段内骨架唯一 + 连接词显式并列 + 因果词禁用"三条硬约束；
- 库侧清理：残留空格、清单式骨架（"其一，"）、中文 parallel/claim 骨架缺口。

三条附带发现：库标注与生成侧负向清单脱节；槽位数常多于链节点数（模型写作量被还回一部分）；规则挡掉的恰是最贴的骨架。
