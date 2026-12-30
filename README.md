# 论文森林 · @kittensleepwalk/dsh-paper-forest

> Version: `1.6.0`

把一篇论文长成一片可以漫游的森林。这个插件接管原来 `paper2forest` 的展示层：
不再需要 `start.bat`、固定端口或单独的服务进程，侧栏直接进入「论文森林」，
结构树、概念网络、原文/中文、搜索与校验都在 DeepSeek Harness 的界面里完成。

兼容 DeepSeek Harness 0.4.0-rc.1 及以上（`engines.dsh: >=0.4.0-rc.1`）；客户端通过 0.4 的 `slots` 服务注册到 `sidebar.panellist` 与 `main` 槽位，React 由 `@deepseek-ai/dsh-client-ui-react` 提供。

## 它做什么

- **论文库**：扫描 `references/researches` 与 `references/surveys`，自动读取 `.forest.json`、`.pmeta`、骨架与概念文件。
- **四层结构树**：读 Title / Abstract、读 Figure / Table、读 Method、读 Discussion 四层节点，支持缩放、拖拽、折叠、定位。
- **概念网络**：论文、结构节点、概念节点组成可交互图谱；概念复用会连回所有出现它的论文。
- **原文 / 中文**：直接阅读 `source/*.md` 与 `*_zh.md`，图片从论文库按安全路径读取。
- **搜索**：跨论文、树、概念与节点搜索。
- **校验与审查**：内置修正后的 `validate.mjs` / `mdcheck.mjs`（结构校验）、`terminology.mjs`（翻译黑话与概念/节点名称体检净化）、术语来源链查询与概念库审阅（概念库 → Wiki百科跨语言核验 → web_search 海量结果少数服从多数，逐途径写入论文 `.forest.json` 的 `terminology.sources`）与 `audit.mjs`（源 Markdown 交付审查：中英一一对应/乱码/PDF 对账/基线回归），可以在界面或 `paper_forest` 工具里运行；审查未通过不得交付。

## 使用

安装插件并重启 DSH 后，在左侧栏点击森林图标，或从侧栏面板进入「论文森林」。
安装方式与「装了重启就消失」的排查见 [docs/install.md](docs/install.md)：用
`node scripts/link-install.mjs`（`link:` 指向中转站目录），不要用插件管理器的 tgz。
首次进入需要在设置里填写论文库根目录，例如：

```text
<你的论文库根目录>
```

根目录需要包含 `dirs.json`，或至少包含 `references/researches` / `references/surveys`。

## 给智能体使用

插件注册 `paper2forest` 技能和 `paper_forest` 工具。工具动作：

| 动作 | 用途 |
| --- | --- |
| `status` | 论文库根目录、是否已配置、计数 |
| `list` | 列出论文与综述 |
| `outline` | 输出某篇论文的结构树大纲 |
| `read` | 读取节点、骨架或概念正文 |
| `search` | 跨论文、树、概念、节点搜索 |
| `validate` | 运行格式校验与术语体检（可 `fix`：修复 Markdown 机械问题、规范化概念/节点名称并替换翻译黑话） |
| `terminology` | 术语体检 `check`/`fix`；来源链查询 `lookup`（概念库 → Wiki百科 → web_search，逐途径写论文配置、联网失败说明）；关键词触发 `review`（可信源优先审阅概念库，重点看无 wikipedia 来源的概念） |
| `audit` | 审查源 Markdown 交付质量（中英一一对应、乱码、PDF 对账、基线与回归保护）；`forestId` + `pagesRead` |
| `where` | 返回技能、脚本、论文库的绝对路径 |
| `open` | 返回在界面打开的面板与路由 |
| `write_init` / `write_tree` / `write_node` / `write_concept` / `write_refs` | `scope:"writing"` 专用：在「论文写作」分区创建/更新模型生成的研究论文树（MR*）或综述森林（MS*）与概念（不写他人论文库）；`write_tree`/`write_node` 写骨架 frontmatter（tag/summary/status/confidence/anchor/refs/sources，节点 tag 与 summary 必填），`write_refs` 为综述在 `agents.json` 登记被引论文；`read` 回传节点 frontmatter |

技能目录 `skill/skills/` 下的子技能（由 `paper2forest` 路由按任务触发）：

| 子技能 | 用途 |
| --- | --- |
| `paper-writing` | 把论文树/提纲写成整篇论文或补全章节；先过材料缺口门（公式/实验结果/代码/算法/思维链），缺料暂停要用户提供；帮做实验、不做实际科研 |
| `academic-writing` | 论文/摘要/审稿回复的撰写与审校：证据绑定、不改断言强度、六遍审校、分级修订报告 |
| `research-design` | 选题、机制逆向、假设与可证伪预测、实验设计、研究故事线 |
| `research-reader` / `survey-reader` | 研究论文 / 综述的结构树与概念网络解析 |
| `genre-judgment` | 判断研究论文还是综述 |
| `mineru-latex-ocr` | PDF 转 Markdown + 图片/表格解析包 |

`mineru-latex-ocr` 的本地模型安装目录由首次安装/登记时的 `setup.py --root <目录>` 写入运行时配置 `<DSH_HOME>/paper-forest/mineru-env.json`（可用 `MINERU_CONFIG` 覆盖）；插件内 `config.json` 只是模型清单模板，不含机器路径。

## 论文库目录

```text
<libraryRoot>/
├─ dirs.json
├─ references/
│  ├─ researches/<paperId>/
│  │  ├─ <paperId>.forest.json
│  │  ├─ source/<paper>.md 与 <paper>_zh.md
│  │  └─ trees/<treeId>/<treeId>.pmeta
│  │     └─ skeleton/<node>.md
│  └─ surveys/<surveyId>/...
├─ concepts/concept-*.md
└─ incoming/                 # 从界面拖入的 PDF
```

侧栏「论文写作」分区单独占用 `<libraryRoot>/writing/`，结构与 `references/` 相同：研究论文树编号 `MR<数字>-<slug>`、综述森林 `MS<数字>-<slug>`，概念在 `writing/concepts/`；论文库与写作区在界面的列表、森林、概念网络、精读、搜索、校验中按 `area` 隔离，互不混放。

## 开发

```bash
pnpm run build     # 把 src/client/* 打包成 dist/client.js
pnpm test          # node:test 单元测试
```

客户端打包器只处理本仓库的 ESM 源码，运行时从 DSH 客户端加载器取 `react` 与 `react-dom`，
不把 React 打进产物。

## 安全边界

- 所有文件读取都限制在论文库根目录内，拒绝 `..` 与绝对路径逃逸。
- API 走 DSH web server 的鉴权（`auth: "required"`），不额外暴露公网监听。
- 上传只接受 `.pdf` / `.md`，落在 `<libraryRoot>/incoming`。

## License

MIT
