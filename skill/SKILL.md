---
name: paper2forest
description: "把论文/综述解析成「思维导图 + 概念网络」并写入论文森林；也提供整篇论文撰写、写作审校与研究设计子技能（paper-writing / academic-writing / research-design），并把模型生成的论文树/综述森林写入「论文写作」分区（MR*/MS*）。触发词：转成树、转成森林、paper2tree、paper2forest、解析这篇论文、论文森林、论文写作区、写整篇论文、生成完整论文、补全论文、审校论文写作、论文摘要审阅、选题与研究设计。"
license: MIT
compatibility: deepseek harness
metadata:
  version: 4.4.0
---

# paper2forest

**Router**：把论文解析成「思维导图 + 概念网络」，解析结果由 DSH 插件 `@kittensleepwalk/dsh-paper-forest` 的「论文森林」页面直接浏览。

## 0. 先拿路径（每次任务开头）

调用工具 `paper_forest`：

- `action: "status"` → 返回 `libraryRoot`、是否已配置、篇数统计。
- `action: "where"` → 返回 `libraryRoot`、`skillDir`、`scriptsDir`、`configFile`。

规则：

- **论文库根目录**记为 `<libraryRoot>`，所有论文数据、`concepts/`、`references/` 都在它下面。
- 本文档里的 `skills/...`、`scripts/...` 路径都相对 **插件技能目录** `<skillDir>`，不是论文库。
- 若 `libraryRoot` 为空：不要猜路径。请用户打开 DSH 左侧栏「论文森林」→「设置」选择论文库根目录；或让用户明确给出目录，然后再继续。
- 所有写文件操作前先确认目标路径在 `<libraryRoot>` 内。

### 0.0 论文写作区（模型生成的森林，与论文库隔离）

- 目录：`<libraryRoot>/writing/`（结构与 `<libraryRoot>/references/` 相同：`writing/references/researches|surveys/<id>/...` + `writing/concepts/`）。
- 编号：模型生成的研究论文树用 **MR** 前缀（`MR01-<slug>`），生成的综述森林用 **MS** 前缀（`MS01-<slug>`）。论文库（他人的论文）仍是 `R*` / `S*`，两者互不混放。
- 工具：`paper_forest` 增加 `scope` 参数（`library` 默认 / `writing`）；读写写作区时传 `scope:"writing"`，论文库与写作区不跨区读取。
- 生成论文/综述森林用写作动作（只写 `<libraryRoot>/writing/`）：
  - `write_init` `{kind:"research"|"survey", title, slug?, tag?, summary?, details?}` → 创建 `<id>.forest.json`（综述同时建 `agents.json`）；
  - `write_tree` `{forestId, treeId, title?, tag?, summary?, status?, nodes:[{id, name?, tag, summary, parentId?, body?, status?, confidence?, anchor?, refs?, sources?}], links?}` → 写 `trees/<treeId>/<treeId>.pmeta` 与骨架 md（frontmatter + body）；**节点 tag 与 summary 必填**（详情页徽标/摘要）；`tag:"概念"` 或 `concept-*` 节点是概念嵌入（地址 `concepts/<id>.md`）；综述除 `master` 外的树会自动登记为 `agents.json` 的 classification 子项；返回 `warnings`（缺 `##` 分节、缺四层分节、summary 与标题相同）需处理；
  - `write_node` `{forestId, treeId, nodeId, name?, tag?, summary?, body?, status?, confidence?, anchor?, refs?, sources?}` → 改节点正文/摘要与骨架 frontmatter（只传 body 时保留既有 frontmatter；旧骨架无 frontmatter 时按 pmeta 补建）；概念节点只能改 name/tag/summary，正文/状态/来源走 `write_concept`；
  - `write_concept` `{conceptId, title?, tag?, summary?, status?, body?, sources?, links?}` → 写 `writing/concepts/<id>.md`。
  - `write_refs` `{forestId, references:[{forestId?, name?, source?, subagent?, depth?, confidence?, note?, state?}]}` → 仅写作区综述（MS）：在 `agents.json` 登记被引论文（`role:"reference"`）；给库内研究论文 `forestId` 时自动带出 `name` 与 `source`，否则必须给 `name`；返回 added/updated/referenceCount 与 parsed/pending。
- 写作树必须与解析参考同形（先读再写，只学结构不抄内容）：研究论文参考 `<libraryRoot>/references/researches/R01-AAYN/`（`trees/master/master.pmeta` + 代表 skeleton 如 `main-attention.md`、`main-encoder-decoder.md`；树内文献节点示例见 `R06-InvocationRefiner/trees/master/skeleton/ref-madaan2023.md`），综述参考 `<libraryRoot>/references/surveys/S01-FMAgent-Survey/`（`trees/c01-execution/c01-execution.pmeta` + 代表 skeleton 如 `t01-fpga.md`、`ref-flightllm.md` + `agents.json`）。`read` 会回传节点 frontmatter（status/confidence/anchor/refs/sources）；骨架正文四层：`## 一句话 / ## 通俗解释 / ## 学术表述 / ## 原文摘录`。
- 写作区没有 PDF：`audit` 不支持；用 `validate`（`scope:"writing"`）校验结构，`outline`/`read`/`search`/`list`/`status` 都支持 `scope:"writing"`。
- 论文库里的 PDF 解析仍走本文档的 research-reader / survey-reader 流程，写入 `references/`，不要写到 `writing/`。

### 0.1 解析前先查论文库（去重，强制）

任何解析开始前（新研究论文 / 综述 / 被引论文），**lead 与所有子智能体都先查论文库**：

1. 调 `paper_forest` `action:"list"` 或 `"search"`，按题目、arXiv/DOI（`source`）、短名核对是否已有对应森林（如研究论文 `R<编号>-<缩写>`、综述 `S<编号>-<缩写>`）。
2. **已存在** → 不重复解析：用户上传的论文直接复用/告知已存在；被引论文直接复用（综述页自动挂标签，不做任何操作）。
3. **不存在** → 才进入正式解析流程（按体裁选 research-reader / survey-reader）。
4. **综述的被引论文**：先按重要性从综述参考文献中选定要解析的候选（见第 7 节），**选定后再查库去重**（已在库→复用不解析；不在库→解析）。查库是"避免重复解析"的手段，不把"库内必须已有"当作前提；参考文献解析名额有限，按重要性选，**至少落实 1 篇**。

## 1. 处理输入文件

1. 用户上传的文件在 `<libraryRoot>/incoming/`；确定 `<id>` 后把最终 Markdown 放到 `references/researches|surveys/<id>/source/`。
2. 如果输入是 PDF：读 `<skillDir>/skills/mineru-latex-ocr/SKILL.md`，按该文档把 PDF 转成 Markdown + 图片/表格解析包，输出落到 `<id>/source/`。
3. 如果输入已是 Markdown：直接使用，不要重复 OCR。
4. 输入目录结构以 `<论文短名>.md` 为主文档；同名 `_zh.md` 是中文翻译（稍后生成）。

### 1.1 模型可用性闸门（强制，禁止静默跳过）

任何 PDF 输入都必须先过这道闸门，再开始生成最终 Markdown：

1. **先检查本地模型环境**：运行 `python <skillDir>/skills/mineru-latex-ocr/scripts/env_config.py --show --json`（或直接运行 `pdf_pipeline.py`，由它调用同一检查）：脚本从用户级运行时配置 `<DSH_HOME>/paper-forest/mineru-env.json`（可用 `MINERU_CONFIG` 指定）读取路径——该配置由首次安装/登记时运行 `setup.py` 写入，插件内 `config.json` 只是模型清单模板、不含机器路径——并报告 `configured`、`state`、`problems` 与 `warnings`（venv、`mineru.json`、模型权重；`state` 取 `ready` / `legacy_ready` / `installing` / `failed` / `missing`）。**"全盘没扫到"不是跳过解析的理由**，也不得据此静默降级。
2. **按 `state` 分支处理（不要一律当成"没下载"）**：
   - `installing`：另一个会话正在运行 `setup.py`（持有安装锁）。告知用户等待安装会话完成，稍后重试解析；**不要**再次发起安装、不要询问是否重新下载模型。
   - `failed`：上次安装失败/中断（标记里带错误原因）。告知用户原因并为用户选择路线；修复环境后重跑 `setup.py`（或已有安装用 `--register-only` 校验登记）。
   - `missing`：未配置或环境不完整，按下方「本地模型不可用时」询问用户。
3. **本地模型不可用时，必须暂停并让用户决定**，用 `ask_user_question` 或明确列出选项，至少给出两条路：
   - **路线 A：安装本地模型并调用模型**（按 mineru-latex-ocr 的「首次运行」询问安装路径，首次安装运行 `setup.py --root <MinerU 安装目录>` 下载权重，已有安装运行 `setup.py --register-only --root <已有安装目录>` 登记，再走 `pdf_pipeline.py` 流水线）；
   - **路线 B：直接用大模型**（用 DSH 的多模态/视觉能力逐页读取 PDF 渲染图，重建 Markdown）。
4. **禁止**：未询问用户就跳过本技能；直接拿纯文本层/粗糙 OCR/大纲摘要糊弄；把"模型未安装"当成任务中止的理由。用户选定路线前不得落盘最终 Markdown。
5. 用户选路线 A：按 mineru-latex-ocr 文档安装并调用模型。用户选路线 B：必须继续满足下方 1.2 的全部约束与审查，**不能因为"走了大模型"就省步骤**。
6. **多会话同时解析**：本地解析经 `pdf_pipeline.py` 的全局队列串行执行（单 worker、按会话轮转），不会并发抢显存、也不会因为别的会话在用模型就报"没有模型"。用 `submit` 提交、用 `wait --session <会话> --timeout 60 --json` 每次取走一个已完成结果（按单个 PDF 流式开始后续环节），不要自己另起并发模型进程或删改 `<mineru_root>/.paper-forest/queue/` 下的文件；细节与退出码见 mineru-latex-ocr 的「多会话与解析队列」。

### 1.2 大模型路线等效约束与审查（不可省略）

路线 B 等价于走子技能 `mineru-latex-ocr` 的产出标准，以下逐项执行并写入最终汇报：

- **逐页阅读**：PDF 按页渲染成图片后逐页读完，禁止只读文本层或抽样若干页；不漏页、不漏公式、不漏表格。
- **图片**：所有非公式图片（框架图、流程图、实验图、示意图等）导出到 `source/images/`（内容哈希命名），正文用 `![](images/<hash>.png)` 引用，图题紧随图片；每张图写 `<图名>.txt` 描述（`[类别]` / `[内容]` / `[关联]` 三段，同 mineru-latex-ocr 规定）。
- **表格**：一律转写为 Markdown 表格，行列数与原文一致，数值逐格核对；合并单元格用 `(跨N行)` / `(跨N列)` 标注；不得把表格压成段落、图片或摘要。表题保留，置于表格上方。
- **公式**：一律 LaTeX（行内 `$...$`、独立 `$$...$$`），保留原文编号（`\tag{n}`）；符号、上下标、花体（`\mathcal`、`\mathbb`）与原文一致，不得用截图代替公式。
- **不丢不增**：标题、作者、脚注、致谢、附录、参考文献、图题表题都要在；不做总结式改写、不补写原文没有的内容。
- **乱码检查**：不得出现 `♂`、`®`、`✂` 这类符号乱码、`�`（U+FFFD 替换字符）或未填充的模板占位符；出现即回炉重做。
- **文件命名**：主文档命名为 `<论文短名>.md`（论文短名有意义时；否则沿用 mineru-latex-ocr 的标题摘要规则）。
- **交付前自动审查（硬门禁，必须实际运行并保留输出）**：
  - 运行：`paper_forest` `action:"audit", forestId:"<id>", pagesRead:<实际逐页阅读的 PDF 页数>`；
  - `pagesRead` 必须如实填写（≥ PDF 实际页数），脚本会与 PDF 页数对账；不能跳过、不能填假数；
  - 输出必须为 `通过`（`ok:true`，0 失败）。任何 FAIL → 修复对应问题后重跑，**审查未通过不得交付、不得声称完成**；
  - 审查覆盖：乱码/占位符（`♂®✂�`/TODO/省略等）、图片/表格/公式/标题/参考文献的中英一一对应、中文篇幅与汉字密度、PDF 页数·图数·表数·公式数对账、`pagesRead` 声明、以及**基线与回归保护**（低于该森林既有交付基线即 FAIL；基线可用 `resetBaseline:true` 重建，但仅在人工复核为更准确的重建时使用）；
  - 汇报里写明：审查通过（N 项）、关键指标（页数/图/表/公式/参考文献/中英字符数）。

## 2. 体裁判断

读 `<skillDir>/skills/genre-judgment/SKILL.md`，判断为 `Research` 或 `Survey`。不确定时按「有分类综述结构 / 大量横向对比」判 Survey，否则 Research。

## 3. 建立论文目录

`<id>` 规范：

- 研究论文：`R<编号>-<缩写>`，如 `R01-AAYN`
- 综述：`S<编号>-<缩写>`，如 `S02-AIAgent-Design`

建立：

```
<libraryRoot>/references/researches/<id>/source/<论文短名>.md
<libraryRoot>/references/researches/<id>/source/<论文短名>_zh.md
<libraryRoot>/references/researches/<id>/source/images/
<libraryRoot>/references/surveys/<id>/source/<论文短名>.md
<libraryRoot>/references/surveys/<id>/source/<论文短名>_zh.md
<libraryRoot>/references/surveys/<id>/source/images/
```

把第 1 步的原文与译文写成 `source/<论文短名>.md` 与 `source/<论文短名>_zh.md`，图片放 `source/images/`（图片名用内容哈希）。**不要**再使用旧版的 `reference/<id>/source` 或 `~/paper2forest/reference` 路径。

## 4. 调用解析器

- Research → 读 `<skillDir>/skills/research-reader/SKILL.md`
- Survey → 读 `<skillDir>/skills/survey-reader/SKILL.md`

解析器只负责写结构树、节点 Markdown、概念 Markdown；**不要**再启动旧版 `start.bat` / 本地 8787 端口服务。

## 5. 审核与修复（必做）

优先用插件工具，不要手拼脚本路径。审查分两层，**两层都要过**：

### 5.1 源 Markdown 交付审查（audit，硬门禁）

在动结构树之前（以及修改源文件之后）先审源文件：

```jsonc
// paper_forest
{ "action": "audit", "forestId": "R14-MemEvolve", "pagesRead": 20 }
```

- 必须 `ok:true` / `通过`；FAIL 则按报告修 `meme_evolve.md` / `meme_evolve_zh.md` / 图片后重跑。
- 选项：`resetBaseline:true` 只用于人工复核过的更准确重建（重建基线）；`noPdf:true` 仅当来源不是 PDF；`allowMissingZh:true` 仅当明确只交付英文。
- 该命令同时写出基线文件 `<stem>.audit.json`（通过时）或 `<stem>.audit.failed.json`（失败时），失败的审查不会覆盖基线。
- 也可直接跑脚本（调试）：

```bash
node "<skillDir>/scripts/audit.mjs" --en "<id>/source/<stem>.md" --zh "<id>/source/<stem>_zh.md" --pdf "<id>/source/<stem>.pdf" --pages-read <N>
```

### 5.2 目标森林结构校验（validate）

1. `paper_forest` `action:"validate"`（等价于 `validate.mjs` + `mdcheck.mjs` + `terminology.mjs`，已带 `--root`）。
2. 若失败且属于 Markdown 机械问题或术语问题：`paper_forest` `action:"validate", fix:true`。`fix` 会先净化概念名称（概念 title/H1 规范为「中文在前、英文括注、全角括号、中英文间空格」；pmeta 概念节点若沿用旧标题则改为中文短名，自定义短名保持不变），再把原文中的翻译黑话按映射表替换（覆盖 `concepts/`、树骨架、`pmeta`、`forest.json` 与 `source/*_zh.md`，不改英文原文）。
3. 再跑一次 `action:"validate"`，确认目标森林通过校验（`validate.mjs`/`mdcheck.mjs`/`terminology.mjs` 对目标森林无 FAIL；若全局 `ok:false` 仅来自**其它**森林的既有问题，须在汇报中注明，并单独校验目标森林通过）。
4. 仍有结构/内容错误时，回到对应解析器修文件，不要改脚本绕过校验。

需要单独跑脚本时（调试用）：

```bash
node "<skillDir>/scripts/validate.mjs" --root "<libraryRoot>"
node "<skillDir>/scripts/mdcheck.mjs" --root "<libraryRoot>"
node "<skillDir>/scripts/terminology.mjs" --root "<libraryRoot>"          # 只检查术语；加 --fix 净化
```

术语规则可在论文库根目录放 `terminology.json` 覆盖（可选，无需覆盖内置规则）：
`{ "concepts": { "concept-xxx": { "title": "规范中文名（English）", "short": "节点短名" } }, "replacements": [ { "from": "黑话", "to": "标准译名" } ] }`。

## 6. 翻译

把主文档翻译为 `<论文短名>_zh.md`，与原文放在同一个 `source/` 目录。正文语言以 `.forest.json` 的 `details.lang` 为准；术语首次出现保留英文原名。

### 6.1 一对一逐段翻译（强制）

- **逐段对齐**：英文主文档的每个标题、每个段落、每个列表项、每条图题/表题、每个表格单元格都要有对应中文译文；章节顺序、编号、层级与原文一致。禁止摘要式翻译、合并段落、删减小节或"略"。
- **图表公式一样不能少**：中文版必须保留与英文版相同的图片引用（`![](images/<hash>.png)`）、表格（完整 Markdown 表格，数值与英文版一致）、公式（LaTeX，编号一致），图题/表题要翻译并保留在相同位置。
- **参考文献保留原文**（英文条目），正文引用标记 `(Author et al., 2025a)` 保留原样不翻译。
- **术语**：首次出现写「中文（English）」，之后可用中文；专有名词（MemEvolve、EvolveLab、MinerU 等）保留原文。使用标准学术译名并保持全文一致，禁止机翻黑话（如「多Agent」→「多智能体」，「赌博机」→「多臂老虎机」，「顺序偏置」→「位置偏置」，「令牌」→「词元」（访问令牌/认证令牌/会话令牌等安全语义保留），「名片」→「卡片」，「分类学」→「分类体系」，「物理知情」→「物理信息」，「在策略…」→「同策略…」，「离策略」→「异策略」，「奖励黑客」→「奖励作弊」，「条件化」→「设定条件」，「代理可靠性/网络协议」→「智能体…」，「整体论」→「层级整体结构」，「无gold」→「无金标准」等）；`terminology.mjs` 会检查并可 `--fix` 修复。
- **页数/篇幅核对**：中文字符数与英文原文字符数应大致相当（不小于英文版字符数的 0.6 倍）；明显偏短即视为摘要式翻译，必须补全。

### 6.2 译文交付前审查（必做，写进汇报）

1. 机器审查（硬门禁）：`paper_forest` `action:"audit", forestId:"<id>", pagesRead:<N>` 必须通过——其中中文版检查项覆盖：图片/表格/公式/标题层级/编号/参考文献的中英一一对应、乱码与占位符、中文非空白字符数 ≥ 英文的 60%、汉字密度 ≥ 5%、正文中文占比；失败即修，不通过不得交付；
2. 人工抽检：抽 5 个原文段落核对译文覆盖与准确性，确认无漏译；发现漏译立即回补并重跑审查；
3. 结构：目标森林通过校验（`validate.mjs`/`mdcheck.mjs`/`terminology.mjs` 对目标森林无 FAIL；若 `paper_forest validate` 因**其它**森林既有问题返回全局 `ok:false`，须在汇报中注明，并单独校验目标森林通过）。

### 6.3 术语来源链查询与概念库审阅（关键词触发）

遇到术语译名不确定、或用户要求核对译名来源时，按固定顺序查询并记录来源（可用 `sourceOrder` 调整，但默认必须遵守）：

1. **概念库（concept_library）**：先查论文库本地概念（`concepts/*.md`）与 `terminology.json` 词汇表。命中即采用（本地可信缓存）；复合术语（如 `LLM token`）会按中心词聚合多个概念的中文公共子串（如「词元成本 / 词元采样」→「词元」）。
2. **Wiki百科（wikipedia）**：概念库未命中时查中/英文 Wikipedia。候选中文名必须通过跨语言链接核验（英文页 langlink → 中文标题，或中文页英文 langlink 反查）；仅中文搜索命中同名页面不算数，避免把无关词条当依据。核验命中即可信译名。
3. **web_search**：以上均未命中或无法连接时，用 `web_search` 工具做**海量罗列**（多条中文查询，如 `"<term>" 中文 翻译`、`token 词元 令牌 翻译`、候选译名对照），把结果（`title/snippet/url`）作为 `webResults` 传给 `terminology`，候选译名放入 `candidates`，由插件做词频统计（标题权重 2、摘要权重 1，少数服从多数；最长候选优先，避免「空真」把「真空真」重复计票）。得票最高者为准可信译名。工具自行抓取的网页可能偏英文，优先由大模型 `web_search` 提供 `webResults`。

```bash
node "<skillDir>/scripts/terminology.mjs" --root "<libraryRoot>" --lookup "LLM token" --forest "<forestId>"
node "<skillDir>/scripts/terminology.mjs" --root "<libraryRoot>" --review --limit 5
```

- **每查询一个途径就写论文配置**：`paper_forest` `action:"terminology", mode:"lookup", term:"<术语>", forestId:"<forestId>"`（可带 `english`、`zh`、`context`、`sourceOrder`、`candidates`、`webResults`、`conceptId`）。每查询完一个途径，插件把该途径是否**真正命中**写入对应 `.forest.json` 的 `terminology.sources.<途径>`：命中写 `true`；未命中或无法连接（如 Wiki 连不上）保持 `false` 并跳到下一途径。`terminology.queries[]` 同时留存候选、得票与尝试记录。
- **联网失败说明**：Wiki百科等联网可信源全部跳过/无法连接、只能改用 `web_search` 多数表决得到结果时，结果中的 `disclaimer` 字段已给出说明文本，**必须在最终回复中原样说明**，例如：「Wiki百科等途径联网失败，采用 web_search 方式检索大数据比对、筛选和统计，选取了「词元」作为「LLM token」的准可信翻译。」
- **安全语义保留**：`token` 在 LLM/大模型语境译「词元」；「访问令牌 / 认证令牌 / 会话令牌 / 签发的令牌 / 授权 / 身份 / 凭证 / Bearer / OAuth」等安全语境保留「令牌」。

**关键词触发概念库审阅（review）**：当用户消息或任务出现「审阅概念库 / 概念库审阅 / 概念库审查 / 术语审查 / 术语审阅 / 术语核验 / 概念来源审查 / terminology review」等关键词时（或显式 `mode:"review"`），第一步**不是**查概念库旧名，而是从 Wiki百科等可信源查起：

1. 插件先统计概念库可信度（`hasWikipedia`、`sources`、`status: draft`、`confidence: low`），优先列出**无 wikipedia 来源 / draft / low / 无 sources** 的概念（`untrusted`）；
2. 对每个概念按 `wikipedia → web_search`（不含 `concept_library`）重新查询，给出 `chosen` 与 `verdictHint`（consistent / mismatch / needs_llm_review）；
3. 返回 `llmReview.instruction`，由大模型据此逐条给出「保留 / 改译」结论、理由与证据链接；确需改译时更新概念 title/H1/pmeta，再跑 `terminology --fix` 净化；
4. `mode:"review"` 支持 `ids` 指定概念、`reviewLimit` 控制数量（默认 5，上限 40）、`sourceOrder`、`webResults`、`noNetwork`。

## 7. 被引论文解析（仅综述触发）

- **仅综述解析触发**被引论文解析；研究论文不建引用树，也不递归解析被引论文。
- **综述方（survey-reader）**：
  1. 从综述正文参考文献中按重要性挑选候选，把候选登记进 `agents.json` 的 `role:"reference"`（`name:"ref-<缩写>"`、`subagent:"research-reader"`、`source`、`confidence`、`depth≤2`；每个分类至少 2 条）；**不创建** `trees/ref-<缩写>/`、`trees/refs/` 或 `trees.reference` 条目，也不建汇总引用树。
  2. 从登记的候选中**至少选 1 篇**要落实的被引论文（至少一篇，不是必须只选一篇，也不是必须全部）；选定后先查库去重（见第 0.1 节）。
  3. 查库结果处理：
     - **已在库** → 直接复用，不解析、不请求解析；综述页会自动挂标签。
     - **不在库** → 按身份处理：综述自身由 lead 直接解析时，由 lead 派发；综述由子智能体解析时，子智能体**不自己开子智能体**，向 lead 返回（或发送）`to lead：xxx需要判断是否在论文库中，如果不在开子智能体解析成树`（每篇一条，附 `source` 便于查库/派发）。
  4. **只建了综述自己的树、没有任何被引论文落实 → 不算完成**；`validate` 会对此报 FAIL。
- **主会话（lead）**：亲自解析或收到 `to lead：` 消息后，**第一步先查论文库**；存在 → 不做任何操作（复用，综述页自动挂标签）；不存在 → 才开 `<xxx>论文解析成树` 子智能体，按 research-reader 正常流程解析（编号按正式流程分配 `R<编号>-<缩写>`，写入 `references/researches/`）。
- 被引论文按正常研究论文处理，在研究论文菜单照常显示；综述页菜单栏自动挂出匹配到的研究论文树标签 `<研究论文 id 后缀>论文`（按引用 `source` / `ref-<缩写>` 与研究论文 `id` 后缀 / 标题自动匹配，无需手工关联）。被引论文的 `details.source`（含 arXiv id/DOI）与 `id` 后缀应与综述引用保持一致，保证自动匹配。
- 校验门禁：`validate` 要求综述 `agents.json` 登记了被引论文，且其中**至少 1 篇**能在库内匹配到研究论文森林（新解析或复用均可）；同时拒绝任何 `ref-*` / `refs` 引用树与残留目录。结构规则见 research-reader / survey-reader。

## 8. 交付

解析完成后：

1. 先确认两层审查均通过：`paper_forest` `action:"audit"`（源 Markdown 交付审查）为 `通过`，且 `action:"validate"` 对目标森林无 FAIL；任一未通过不得交付。**综述还须通过 validate 的"被引论文已落实"校验**（`agents.json` 登记了被引论文，且至少 1 篇已落实为库内研究论文森林——新解析或复用均可）。
2. 用 `paper_forest` `action:"open"` 取得面板 hash。
3. 告诉用户：打开 DSH 左侧栏「论文森林」，从论文列表进入；或直接使用该 hash。
4. 汇报：id、标题、体裁、树数、节点数、概念数、审查结果（audit 通过项数与关键指标）、校验结果、仍未解决的告警。

**不要再**输出 `start.bat`、`stop.bat`、`http://127.0.0.1:8787/`、`curl /api/health` 之类的旧服务指令。

## 9. 写作与研究设计（可选，按任务触发）

- 用户要求**写整篇论文、把论文树/提纲写成完整论文、补全论文缺失章节**时：读 `<skillDir>/skills/paper-writing/SKILL.md`（先过材料缺口门：公式/实验结果/代码/算法设计/思维链；缺料暂停要用户提供；本插件帮做实验，不做实际科研）。
- 用户要求**写/改/审/投稿/摘要/审稿回复/润色**论文文字时：读 `<skillDir>/skills/academic-writing/SKILL.md`（六遍审校、证据绑定、不改变断言强度、分级修订报告）。
- 用户要求**选题/提研究问题/解释机制/提假设/实验设计/把研究故事讲清楚**时：读 `<skillDir>/skills/research-design/SKILL.md`（问题卡、机制链与 rival、可证伪预测、实验设计、故事线）。
- 两个子技能都以论文库里的结构树、概念节点与原文摘录为证据来源：先用 `paper_forest` 的 `search` / `read` / `outline` 取材；论文库里没有的文献、数据、数字一律标注待查，**禁止编造**。
- 写整篇论文/综述并写入写作区时，`paper-writing` 还要先读 `R01-AAYN`（研究论文结构参考）/ `S01-FMAgent-Survey`（综述结构参考）并把树写成同形（见 0.0「写作树必须与解析参考同形」）。

## ★ 概念必列：名词即节点（宁多勿漏）

凡文中出现的专业术语、技术概念、算法名、方法名、框架名、协议名、指标名、模型名，即使没有展开解释，也必须成为树里可见的节点。普通泛指词（系统、方法、性能、效率）不列；不确定时倾向列出。

三级落法（必须选一级）：

1. **有引用文献**：建概念节点，`node-links.ref` 指向文献节点（树内内联的 `tag:"文献"` 引用节点），从引用文献提取定义补全。
2. **有权威词条**：建概念节点，写 `wikipedia` 字段，填真实中英文词条 URL。
3. **无可引无可查**：仍建 stub 节点，一句话 + 正文注明「文中仅提及未展开，待查」，`meta.status:"draft"`、`confidence:"low"`，禁止编造定义。

**概念/节点命名规范（防翻译黑话）**：概念 `title`、H1 与树节点名称用「中文在前 + 英文括注」的中文名（如 `激活率（Activation Rate）`、`工具集成推理（TIR, Tool-Integrated Reasoning）`），禁止英文在前括注中文（`Activation Rate（激活率）`）；中文标题用全角括号 `（）`；中文与英文/数字之间留空格；纯专名（AgentBench、BFCL v3、FlashAttention）保留原文。节点短名可用作者定义的中文简称（如 `循环神经网络`、`CNOP-I`）。`terminology.mjs --fix` 会先净化 title/H1 与 pmeta 概念节点 name，再按映射表替换原文用词。

## ★ 数据格式（统一契约）

### `.forest.json`

研究论文：

```json
{
  "formatVersion": 1,
  "id": "R01-AAYN",
  "title": "Attention Is All You Need",
  "tag": "研究论文",
  "summary": "一句话总结",
  "details": { "authors": ["..."], "year": 2017, "venue": "NeurIPS", "lang": "zh", "source": "arxiv:1706.03762" },
  "meta": { "status": "verified" },
  "trees": ["master"],
  "edges": []
}
```

综述：

```json
{
  "formatVersion": 1,
  "id": "S01-XXX",
  "title": "综述标题",
  "tag": "综述论文",
  "summary": "一句话总结",
  "details": { "authors": ["..."], "year": 2025, "venue": "...", "lang": "zh", "source": "..." },
  "meta": { "status": "verified" },
  "trees": {
    "master": { "id": "master", "title": "综述总览", "address": "trees/master/master.pmeta" },
    "slave": [
      { "id": "c01-execution", "title": "执行优化", "address": "trees/c01-execution/c01-execution.pmeta" }
    ]
  },
  "edges": []
}
```

不再有引用树：`trees` 中只列综述自己的主树与从树（旧数据里的空 `reference: []` 允许兼容，非空会被校验脚本拒绝）。被引论文解析成独立研究论文，流程见第 7 节；每篇综述至少落实 1 篇被引论文树（新解析或复用），否则 `validate` 报 FAIL。

`details.type` 可选：`"research"` / `"survey"`；插件也会按所在目录（`researches` / `surveys`）判断。

### 树 `.pmeta`

```json
{
  "formatVersion": 1,
  "id": "master",
  "name": "论文标题",
  "tag": "研究论文",
  "summary": "一句话总结",
  "address": "references/researches/R01-AAYN/trees/master/skeleton/_root.md",
  "details": { "authors": ["..."], "year": 2017, "venue": "NeurIPS", "source": "arxiv:1706.03762" },
  "meta": { "status": "verified" },
  "children": [
    {
      "id": "main-problem",
      "name": "研究问题",
      "tag": "引言",
      "summary": "一句话",
      "address": "references/researches/R01-AAYN/trees/master/skeleton/main-problem.md",
      "node-links": { "byref": [], "ref": ["concept-rnn"] },
      "children": [
        {
          "id": "concept-rnn",
          "name": "循环神经网络",
          "tag": "概念",
          "summary": "序列建模的主流方法",
          "address": "concepts/concept-rnn.md",
          "node-links": { "byref": ["main-problem"], "ref": [] },
          "children": []
        }
      ]
    }
  ]
}
```

`address` 规则：

- 骨架节点：相对 `<libraryRoot>`，形如 `references/researches/<id>/trees/<tree>/skeleton/<node>.md`
- 概念节点：相对 `<libraryRoot>`，固定 `concepts/concept-<name>.md`
- 树根 `address` 指向 `_root.md`；从树的 `address` 必须指向**该从树自己的** `skeleton/_root.md`，不要复制主树路径。

研究论文主树：`id` 固定 `master`，`name` 为论文标题；`tag` 根节点固定 `"研究论文"`。
综述：主树 `id:"master"`，`name:"综述总览"`；从树 `id:"c<编号>-<分类缩写>"`，`tag:"分类"`。

### 概念 Markdown frontmatter

```yaml
---
id: concept-attention
type: concept
title: 注意力机制
tag: 概念
summary: "让模型关注输入不同位置的机制"
status: verified
confidence: high
sources:
  - { paper: "Attention Is All You Need", content: "原文摘录 (Sec 2, Para 1)", path: "references/researches/R01-AAYN/source/attention/attention.md" }
links:
  - { with: concept-transformer, relation: "组成", detail: "注意力是 Transformer 的核心组件" }
---
```

- `summary` ≤30 字；`links.with` 必须是已存在的 concept id。
- `sources.path` 相对 `<libraryRoot>`，指向解析后的 Markdown。
- 概念正文三层：一句话（≤10 字）、通俗解释（2~5 句，禁止一句带过）、学术表述（LaTeX/表格可复现）。
- 非概念节点四层：一句话、通俗解释、学术表述、原文摘录（含 `(Sec x, Para y)`）。

### 骨架 Markdown frontmatter

写作区 skeleton 由 `write_tree`/`write_node` 写入以下 frontmatter（解析参考 R01/S01 的骨架同形）：

```yaml
---
id: main-attention
type: skeleton
title: 注意力机制
tag: 方法
summary: "用查询—键—值加权聚合序列信息"
status: draft
confidence: high
anchor: "Sec 3.2"
refs:
  - concept-attention
sources:
  - { paper: "Attention Is All You Need", content: "原文摘录 (Sec 3.2, Para 1)", path: "references/researches/R01-AAYN/source/attention/attention.md" }
---

## 一句话
...
## 通俗解释
...
## 学术表述
...
## 原文摘录
...
```

- `id` 与 pmeta 节点 id 一致；`title/tag/summary` 与 pmeta 同步；`status` 默认 `draft`，核验后才 `verified`；`refs` 为相关概念 id；`sources` 的 `path` 相对 `<libraryRoot>`。
- 详情页根据这些字段渲染 tag 徽标、草稿/已核验、置信度、锚点、`##` 分节、相关概念与原文摘录。

## ★ 落盘前自查

- [ ] `.forest.json` 的 `trees` 完整，且每棵树文件存在。
- [ ] 每个节点 `id` 唯一；`address` 指向真实文件。
- [ ] 概念节点都在 `concepts/`，不在树内复制。
- [ ] 文中专业术语都有节点（含 stub）。
- [ ] `node-links` 双向引用正确，无悬空 id。
- [ ] 节点 Markdown 无 CRLF 混用、无乱码、无多余空行。
- [ ] 源 Markdown 审查通过：`paper_forest` `action:"audit"` 返回 `通过`（0 失败；`pagesRead` 如实填写）；未通过不得交付。
- [ ] 目标森林通过校验（`validate.mjs`/`mdcheck.mjs`/`terminology.mjs` 无 FAIL；全局 `ok:false` 若仅来自其它森林须注明）。
- [ ] 综述：`agents.json` 登记被引论文（每分类≥2），且至少 1 篇被引论文已落实为库内研究论文森林（新解析或复用），validate 被引覆盖通过；未建任何 ref-*/refs 树。
- [ ] 概念 title/H1 与 pmeta 概念节点名称一致（中文在前、英文括注），未残留机翻黑话（`terminology.mjs --fix` 或 `validate fix:true` 可净化）。
