# Changelog

Version history of `@kittensleepwalk/dsh-paper-forest`.

## v1.5.2

- 新增术语来源链查询（`paper_forest terminology` 的 `mode:"lookup"`、`terminology.mjs --lookup`）：默认顺序为 **概念库 → Wiki百科 → web_search**，顺序可用 `sourceOrder` 调整。概念库支持复合术语按中心词聚合多个概念（如 `LLM token` → 词元）；`token` 的 LLM 语境译「词元」，访问令牌/认证令牌/会话令牌/签发的令牌等安全语义保留「令牌」。
- Wiki百科候选必须通过跨语言链接核验（英文页 langlink / 中文页英文 langlink），仅中文搜索命中不采纳；联网请求支持系统代理（Windows 注册表 `ProxyServer`）并修复 `https` 代理隧道连接。
- web_search 改为海量结果词频多数表决（标题权重 2、摘要权重 1；最长候选优先避免子串重复计票）；候选抽取识别 `词元（token）`、`token（词元）`、`“词元”` 等对照写法；工具自行抓取偏英文时可由大模型把 `web_search` 结果作为 `webResults` 传入。
- 每查询一个途径就把该途径**是否真正命中**写入论文 `.forest.json` 的 `terminology.sources.<途径>`（未命中或无法连接保持 `false` 并跳下一途径）；`terminology.queries[]` 留存候选、得票、尝试记录；可信源全部联网失败而改用 web_search 时生成 `disclaimer` 说明文本。
- 新增**关键词触发概念库审阅**（`mode:"review"`、`terminology.mjs --review`，关键词含「审阅概念库 / 术语审阅 / 概念来源审查 / terminology review」等）：第一步从 Wiki百科等可信源查起（不含概念库旧名），优先审阅无 wikipedia 来源、draft、low confidence、无 sources 的概念，返回 `verdictHint` 与 `llmReview.instruction`。
- 更新主技能、`research-reader`、`survey-reader`、README 与 DETAIL 文档，新增 `test/terminology-lookup.test.mjs`。

## v1.5.1

- 新增术语体检与净化：`terminology.mjs` 先规范化概念名称（概念 `title`/H1 统一为「中文在前、英文括注、全角括号、中英文间空格」；树 `pmeta` 概念节点 `name` 若沿用旧标题则改为中文短名，自定义短名如 `循环神经网络`/`CNOP-I` 保留），再把原文/译文中的翻译黑话按映射表替换为标准术语（覆盖概念、树骨架、`pmeta`、`forest.json` 与 `source/*_zh.md`，不改英文原文）。内置规则覆盖「令牌」→「词元」（访问令牌/认证令牌/会话令牌等安全语义保留）、「名片」→「卡片」、「在策略…」/「离策略」→「同策略…」/「异策略」、「奖励黑客」→「奖励作弊」、「条件化」→「设定条件」等。
- `paper_forest` 的 `validate` 动作现同时运行 `validate.mjs` + `mdcheck.mjs` + `terminology.mjs`；`fix:true` 会一并净化概念/节点名称与翻译黑话。支持论文库根目录 `terminology.json` 覆盖规则。
- 主技能与 `research-reader` / `survey-reader` 增加术语用词规范与自查项。

## v1.5.0

- 首次公开发布：论文森林插件 `@kittensleepwalk/dsh-paper-forest`。
- 侧栏入口与四层结构树（读 Title / Abstract、读 Figure / Table、读 Method、读 Discussion）。
- 概念网络、原文/中文对照阅读、跨论文/树/概念/节点搜索。
- 内置 `validate` / `mdcheck` 结构校验与 `audit` 源 Markdown 交付审查。
- 注册 `paper2forest` 技能与 `paper_forest` 工具，随附子技能（paper-writing、academic-writing、research-design、research-reader、survey-reader、genre-judgment、mineru-latex-ocr 等）。
- 安装方式：`node scripts/link-install.mjs`（`link:` 中转站目录），详见 `docs/install.md`。
