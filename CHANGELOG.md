# Changelog

Version history of `@kittensleepwalk/dsh-paper-forest`.

## v1.6.0

- 适配 DeepSeek Harness 0.4（`engines.dsh: >=0.4.0-rc.1`）：客户端改由 `@deepseek-ai/dsh-client-ui-react` 提供 React，注册到 0.4 的 `sidebar.panellist`、`main` 与 `plugins.bundle.settings` 槽位；插件详情「设置」页直接展示论文森林说明。
- 设置页改版为带个人徽记的紧凑页头与三步引导卡片，新增 `assets/emblem.png`、`icon.png`（带金色羽毛与黑猫边框的专属图标），移除旧的 `icon.svg`。
- 本版并入原 v1.5.6 的写作树增强（解析参考、frontmatter、`write_refs`、`read` 返回 frontmatter 与 `file`）。
- 修复 `apply` 在客户端热重载后不更新已注入样式的问题。

## v1.5.6

- 写作树接入解析参考，修复新建论文写作树「瞎写」、详细页没有形像的问题：
  - `paper-writing` 技能（1.1.0）新增强制「结构参考（写树前必读）」：研究论文读 `R01-AAYN`（`master.pmeta` + 代表 skeleton），综述读 `S01-FMAgent-Survey`（`c01-execution.pmeta` + 代表 skeleton + `agents.json`）；新增「写作树详细页格式（必须）」：森林/pmeta/骨架 frontmatter、四层 `## 一句话 / 通俗解释 / 学术表述 / 原文摘录`、研究论文 `tag:"文献"` 节点与综述 `write_refs` 登记、`read` 复核与 `validate`。
  - `write_tree`/`write_node` 写骨架 frontmatter（`id/type/title/tag/summary/status` 及可选 `confidence/anchor/refs/sources`）；`write_tree` 强制节点 tag 与 summary 必填并返回 `warnings`（无 `##` 分节、缺四层、summary 与标题相同）；`write_node` 仅传正文时保留既有 frontmatter，旧骨架无 frontmatter 时按 pmeta 补建；概念节点字段受限并指向 `write_concept`。
  - 新增 `write_refs`（写作区综述专用）：在 `agents.json` 登记 `role:"reference"` 被引论文，给库内研究论文 `forestId` 自动带出 `name/source`，返回 parsed/pending；`read` 动作回传节点 `frontmatter` 与 `file`。
  - 主技能（4.4.0）补「骨架 Markdown frontmatter」契约与写作区参考说明；新增/更新 `test/writing.test.mjs` 覆盖 frontmatter、四层警告、`write_refs` 与引用匹配。

## v1.5.5

- 修复本地解析队列在 Windows 上弹出空白命令行窗口：无控制台的 backend worker 拉起的 venv 阶段进程（`run_in_venv`）、MinerU 子进程与图片描述子进程现在统一带 `CREATE_NO_WINDOW`；MinerU 改由 `python -P -m mineru.cli.client` 直接启动，避免插件 `scripts/filelock.py` 遮蔽第三方 `filelock` 包。解析成功与失败路径、`submit`/`wait` 全流程监控无新可见窗口。

## v1.5.4

- 跨会话本地解析协调：新增全局解析队列（`parse_queue.py`）与单 worker（`parse_worker.py`），多会话解析不同论文时串行排队、**按会话轮转**，不再并发抢显存或静默回退 CPU；任务幂等（同会话+同 PDF+同选项返回同一任务号），异常中断自动回收（最多 3 次尝试），空闲 10 分钟退出、下次提交自动拉起。
- 逐 PDF 结果流：`pdf_pipeline.py` 新增 `submit` / `wait` / `status` 子命令，每个 PDF 完成即写结果记录，`wait --session ... --timeout 60 --json` 每次取走一个，取走后删除；旧 `--pdf/--input` 用法保留（提交后阻塞等待），但失败/部分失败会返回非零退出码（1/4），不再吞错。每个任务输出隔离到 `<output>/<task_id>/attempt-<n>/`，同名 PDF 不再互相覆盖。
- 模型环境就绪标记与安装互斥：`setup.py` 全程持有 `<mineru_root>/.paper-forest/setup.lock` 并写 `<mineru_root>/.paper-forest/ready.json`（`installing` → `ready`，失败/中断写 `failed` 与原因，`--venv-only` 记为未完成）；`env_config.py check()` 新增 `state`（`ready/legacy_ready/installing/failed/missing`）与 `warnings`，`installing` 且安装锁存活时解析/安装直接以退出码 3 结束并提示等待（不重复安装、不误报"没下载"）；`--register-only` 校验通过后写 `ready`。旧安装无标记时按 `legacy_ready` 兼容。
- 公式缓存并发安全：新增 `cache_util.py`（`<cache>.lock` 加锁后重读合并再原子写），`latex_worker.py` 只合并新增条目，避免多任务/多进程写缓存互相覆盖；md 改为原子写。新增 `filelock.py`（Windows `msvcrt` / POSIX `flock`，仅标准库）。
- 兼容 MinerU 2.x 的嵌套输出目录（`<out>/<pdf名>/<auto>/xxx.md` 自动拍平）；`mineru_worker.py` 按安装配置显式注入 `MINERU_MODEL_SOURCE`，避免离线/被墙时 MinerU 默认走 huggingface 卡在 layoutreader 联网下载。
- 更新主技能、`mineru-latex-ocr` SKILL 与 FAQ（多会话队列、`installing/failed/missing` 分支、退出码）；新增 `test/parse-queue.test.mjs` 与 `test/parse_queue_selftest.py`（队列幂等/轮转/消费/回收/就绪状态/安装锁/缓存合并/阶段结果）。

## v1.5.3

- 修复 `mineru-latex-ocr` 本地模型路径来源：不再在插件技能内硬编码/推荐 `~/.agents` 安装位置，统一由运行时配置 `<DSH_HOME>/paper-forest/mineru-env.json`（可用 `MINERU_CONFIG` 指定）驱动；插件内 `config.json` 只保留模型清单模板。
- `setup.py` 新增 `--root <MinerU 安装目录>` 与 `--register-only`：首次安装或登记已有安装时原子写入运行时配置（绝对路径、含 `environments` 与 `models`），之后改目录只需重跑 `--root`，插件同步/升级不覆盖配置。
- 新增 `env_config.py --show [--json]` 检查入口：配置缺失时明确报"未配置本地模型位置"，不再误报"没下载"或指向 `.agents`；`pdf_pipeline.py`、worker、`audit.mjs` 统一从该配置读取路径。旧版配置仅作只读回退。
- 更新主技能与 `mineru-latex-ocr` SKILL/FAQ 文档，新增 `test/mineru-config.test.mjs`。
- 修复 `audit.mjs` / `pdf_facts.py` 的题注识别：不再只认句点，支持 `Figure N:`、`Table N:` 及全角冒号/句点，避免 PDF 冒号题注被误判为缺失；新增 `test/pdf-caption.test.mjs`。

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
