---
name: mineru-latex-ocr
description: "Local MinerU + LaTeX_OCR combination: Convert PDF files to high-precision Markdown + LaTeX. Layout analysis → Formula screenshot → Secondary refinement by LaTeX_OCR, with formula accuracy rate of 95%+. Pure Python single entry, environment self-initiation, no need for Docker. Model install paths are read from the runtime config (mineru-env.json, written by setup.py on first install/registration), and the calling code is in this skill. It is used for extracting mathematical content from academic papers, textbooks, and technical reports, including multi-columns, nested tables, and complex formula scenarios. Trigger words: PDF to Markdown conversion, formula recognition, MinerU, LaTeX OCR, paper parsing, literature digitization."
license: MIT
compatibility: deepseek harness
metadata:
  version: 3.0.0
  structure: skill-entry
---

# MinerU + LaTeX_OCR 联合 PDF→Markdown

把 PDF 精准转换为可编辑的 **Markdown**，PDF中的公式转换为可编辑的 **LaTeX**。

## 目录架构

**本地模型安装目录**（用户首次安装/登记时指定，目录本身即安装根目录，含 `venv/`、`models/`、`cache/`、`mineru.json`、`output/`）：

```
<用户指定安装目录>/MinerU/     # 例：D:/Evironment/MinerU
├── venv/            # 独立 Python 环境（mineru/pix2tex 代码装在这里）
├── cache/
│   ├── modelscope/  # MinerU 模型权重（modelscope 源下载）
│   ├── hf/          # huggingface 缓存（pix2tex 等）
│   └── torch/       # torch hub 缓存
├── mineru.json      # mineru 配置（下载源、模型目录）
└── output/          # 解析结果
```

**本 skill**（随插件发布，插件技能目录只读，不放运行时配置）：
```
<skillDir>/skills/mineru-latex-ocr/
├── config.json            # 模型清单模板（不含机器路径）
└── scripts/
    ├── setup.py           # 一次性自举：建venv/装依赖/下模型/写配置/清洗
    ├── pdf_pipeline.py    # ★ 模型调用入口，除非用户要求且已有代码功能不全，否则禁止额外写代码
    ├── mineru_worker.py   # venv 内 MinerU 初提
    ├── latex_worker.py    # venv 内 LaTeX_OCR 精修
    └── env_config.py      # 路径解析
```

**运行时路径配置**（所有脚本只认它，首次安装/登记时由 `setup.py` 写入）：

- `<DSH_HOME>/paper-forest/mineru-env.json`（`DSH_HOME` 未设置时为 `~/.dsh`）；环境变量 `MINERU_CONFIG` 可指定别的配置文件。
- 插件同步/升级不会覆盖它；插件内的 `config.json` 只是模型清单模板，**不要**把安装路径写进插件目录。
- 旧版配置（技能根 `config.json`、旧版 `~/.agents` 技能目录下的 `mineru-latex-ocr/config.json`）仅作只读回退，命中后用 `setup.py --register-only --root <已有安装目录>` 迁入运行时配置。

## 用法

### 模型可用性闸门（强制，不得静默跳过）

解析任何 PDF 之前，先检查本地模型环境：

1. 检查本地模型环境：首选运行 `python <skillDir>/skills/mineru-latex-ocr/scripts/env_config.py --show --json`（它从运行时配置 `<DSH_HOME>/paper-forest/mineru-env.json` 或 `MINERU_CONFIG` 读取 `environments`，检查 venv 与 MinerU / LaTeX_OCR 权重并返回 `configured` / `state` / `problems` / `warnings`）；也可以直接读取该配置的 `environments`（`mineru_root`、`venv_python`、`models_dir`、`mineru_config`）。配置缺失或未就绪时不得凭猜测的 `.agents` 等固定路径下结论。
2. 允许扫描已知常见目录去**定位已有安装**，但**扫描全盘没找到不等于可以跳过**：不得未询问用户就改用纯文本抽取、粗糙 OCR、大纲摘要或直接放弃。
3. 按 `state` 分支（不要一律当成"没下载"）：
   - `installing`：另一个会话的 `setup.py` 正在安装（持有 `<mineru_root>/.paper-forest/setup.lock`），解析命令会返回退出码 3。告知用户等待安装会话完成，稍后用 `env_config.py --show --json` 复核再继续；**不要**重复安装或询问重新下载。
   - `failed`：安装标记记录了失败/中断原因；向用户说明原因，修复后重跑 `setup.py`（已有完整安装用 `--register-only` 重新校验登记）。
   - `missing`：未配置或环境不完整，进入下一步询问用户。
4. 本地模型缺失、不完整或不可用时，**必须停下来让用户决定**（用 `ask_user_question` 或明确列出选项），至少给出：
   - **安装本地模型并调用模型**：按下方「首次运行」询问安装地址，运行 `setup.py --root <安装目录>`（已有安装用 `setup.py --register-only --root <已有安装目录>` 登记），完成后走 `pdf_pipeline.py`；
   - **直接走大模型**：不装本地模型，由主模型的多模态/视觉能力逐页读取 PDF 渲染图重建 Markdown（产出标准仍必须满足下方「大模型路线等效约束与审查」）。
5. **严禁**：未询问用户就跳过本技能；把"没扫到模型"当作跳过/中止的理由；在用户选定路线前就开始产出最终 Markdown。

### 首次运行：征求安装

如果用户电脑没有python环境（只看环境变量），则询问用户：

- 安装python环境（建议）
- 扫描整个电脑判断python环境安装位置（不建议）
- 指定python地址（建议）
- 其他答案

如果用户电脑已经安装python环境且没有本地模型参数，则询问用户：

- 是否运行以下指令进行本地模型安装（无需软件，有python即可直接调用模型）：`python <skillDir>/skills/mineru-latex-ocr/scripts/setup.py --root <安装目录>`
- 指定已安装的本地模型参数地址（运行 `python <skillDir>/skills/mineru-latex-ocr/scripts/setup.py --register-only --root <已有安装目录>` 登记）
- 其他答案

setup.py 自动完成以下操作：把 `<安装目录>` 写入运行时配置 `<DSH_HOME>/paper-forest/mineru-env.json`（首次写入/换目录更新）→ 在 `<安装目录>/.paper-forest/ready.json` 写安装状态标记（开始写 `installing`，完成写 `ready`，失败/中断写 `failed` 并带原因）→ 该目录下建 venv → 装 torch(cu128)+mineru+pix2tex+opencv → 写 `<安装目录>/mineru.json`（modelscope 国内源）→ 下载模型 `<安装目录>/cache` → 清洗 __pycache__。幂等可重跑；`--register-only` 只校验并登记已有安装，不装依赖、不下模型（校验通过写 `ready`，不通过写 `failed`）。安装全程持有 `<安装目录>/.paper-forest/setup.lock`；另一个会话已在安装时，本命令直接以退出码 3 结束、不做任何改动——此时不要重试或改用别的目录，等对方结束即可。

如果用户选择运行 setup.py，先询问用户 MinerU 安装目录（即含 `venv/`、`models/`、`cache/`、`mineru.json` 的那一层，例如 `D:/tools/MinerU`、`D:/Evironment/MinerU`），由用户选择可写目录，**不推荐 `.agents` 等固定路径**。确认后把它作为 `--root` 传给 setup.py，由 setup.py 写入运行时配置；之后换目录只需用新的 `--root` 重跑 setup.py，无需改插件内任何文件。配置就绪后，用 `python <skillDir>/skills/mineru-latex-ocr/scripts/env_config.py --show --json` 复核 `ok:true` 再开始解析。

### 解析 PDF

```bash
python <skillDir>/skills/mineru-latex-ocr/scripts/pdf_pipeline.py --pdf paper.pdf
python ... --pdf paper.pdf --device cpu      # 强制 CPU
python ... --input ./papers --workers 4      # 批量
python ... --pdf paper.pdf --skip-mineru     # 只精修已有结果
```

流程：MinerU 初提（pipeline 后端）→ `formula_*.png` 截出 → LaTeX_OCR 精修替换为 `$$...$$`。<名称>按照以下顺序：如果pdf源文件名称有实际含义，则直接使用；否则使用标题；如果没有标题，则总结出八字以内的简洁标题作为文件夹名。

上述旧用法仍然可用：会提交到解析队列并在**本会话**按提交顺序阻塞等待，每个 PDF 的输出独立落在 `<output>/<task_id>/attempt-<n>/`（`--skip-mineru` 时若该目录无 md，会从旧输出目录 `<output>/<pdf名>/` 复制一份再处理）。

### 多会话与解析队列

多个会话同时解析不同论文时，**不要并发直跑模型**。本地解析统一经全局队列 `<mineru_root>/.paper-forest/queue/`：只有一个 worker 进程（`parse_worker.py`），一次只处理一个 PDF，因此不会出现显存抢占/OOM，也不存在"模型已被别的会话占用、没有第二份"的错误；第二个会话的任务会排队等待而不是报错。

```bash
# 提交（不等待）；会话标识默认取 DSH_SESSION_ID，可用 --session 显式指定
python .../pdf_pipeline.py submit --pdf paper.pdf --json
python .../pdf_pipeline.py submit --input ./papers --json
# 轮询并取走一个已完成结果（每个 PDF 完成即可开始后续环节，无需等整批）
python .../pdf_pipeline.py wait --session <会话> --timeout 60 --json
python .../pdf_pipeline.py wait --task <任务号> --timeout 60 --json
# 查看本会话/指定任务进度（含阶段：mineru/latex/table_convert/describe）
python .../pdf_pipeline.py status --session <会话> --json
```

- **公平调度**：任务按会话轮转领取（同一会话只有没有更久未服务的其他会话时才连续处理），一个会话一次提交多篇不会长时间霸占模型；单会话多篇时仍连续处理。
- **逐 PDF 结果**：每个任务完成后结果写入 `done/`，`wait` 每次取走一个，返回该任务的 `md_path` / `out_dir` / `stages` / `status`，取走后记录删除（不重复返回）。结果按 `finished_at` 最早优先。
- **幂等**：同一会话对同一 PDF、同一选项重复 `submit` 返回同一个任务号（`deduped:true`），不会重复解析；换了 `--output`/`--device` 等选项视为新任务。
- **worker 生命周期**：首次 `submit` 自动拉起（后台、日志在 `<queue>/worker.log`），空闲 10 分钟后自动退出，下次 `submit` 再拉起；启动时自动回收上次异常中断的 `running` 任务（最多 3 次尝试，超过判 `failed`）。**不要**手动杀 worker 或删 `pending/running/done/consumed` 文件。
- **退出码**：`wait`：`done=0`、`partial=4`（md 已产出但公式/表格/图片描述中有阶段失败）、`failed=1`、超时仍未完成=`3`（继续轮询即可）、任务不存在或结果已被取走=`2`；`submit`：另一个会话正在安装模型=`3`、模型环境缺失/失败=`4`。`status` 只读。
- **失败与状态**：MinerU 失败或没产出 md 判 `failed`；后续阶段失败但 md 已有则判 `partial`，失败细节在 `stages[].error` 与 `warnings`。旧版阻塞用法也同样返回非零退出码，不再吞掉失败。
- **公式缓存**：默认 `<output>/.formula_cache.json`，多个任务/进程共享时用 `<cache>.lock` 串行合并、原子写入，不会互相覆盖丢条目。
- **输出目录**：`<output>/<task_id>/attempt-<n>/` 按任务与尝试隔离，不存在两个会话同名 PDF 互相覆盖的问题。
- **MinerU 输出布局**：兼容 MinerU 2.x 的嵌套输出 `<out>/<pdf名>/<auto>/xxx.md`（自动拍平到 `<out>/`，images 一并归位），也兼容旧版直接写 `<out>/xxx.md` 的布局。
- **模型源**：worker 会把安装配置里的 `model_source`（默认 modelscope）显式写入 `MINERU_MODEL_SOURCE`（若用户环境变量已设置则以用户为准），避免 MinerU CLI 默认走 huggingface 在离线环境卡在 layoutreader 下载。

## 执行规则（约束）

- **调用一律经 pdf_pipeline.py 入口**，主进程不直接 import 模型；worker 全部在 venv 内跑
- **多会话只走队列**：`submit`/`wait`/`status`；不要绕过队列另起模型进程，不要并发调用 `pdf_pipeline.py` 旧用法来"加速"（曾导致显存争抢/CPU 回退，且旧版同名 PDF 输出目录会互相覆盖）
- **路径从运行时配置解析**（`<DSH_HOME>/paper-forest/mineru-env.json`，由首次安装/登记写入），不向外部申请额外读写权限；模型权重征求用户意见，不随便找路径安装
- **设备**：`--device auto` 自动选（显存 ≥6GB 用 GPU，否则 CPU）；`--device cpu` 强制
- **结果落地**：文本图片表格保存markdown，公式 LaTeX 可复制、可搜索、可渲染
- **文件名规则**：保存 md 时优先用原 PDF 文件名——但若原文件名只是数字编号/ID（如 `2412.13437v1`、`12345`）等无实际含义，则改为：① 有标题用标题；② 无标题则用内容总结一句话作文件名（脚本自动从 md 首个标题或首行文本抽取；标题为英文/中文均可）
- **图片描述规则**：`images/` 下每张非公式图片生成一个独立 `<图名>.txt`（如 `fig_001.png.txt`），内容含三部分——`[类别]`（表格/框架图/流程图等）、`[内容]`（图内文字与元素）、`[关联]`（元素间连线/箭头/颜色/顺序等纯描述，不做分析）。`formula_*.png` 除外（已转 LaTeX）。若是主模型没有视觉多模态功能，则申请使用
- **表格格式规则**：MinerU 输出的 HTML `<table>` 一律转 markdown `|xxx|` 格式保证可读——合并单元格以标注占位（如 `(跨2行)`、`(跨2列)`）表示，空位补齐；原文件自动备份 `.bak`，`--no-table-convert` 可关
- **首次运行慢**：模型下载 1~3GB 走 modelscope 国内源（落 `cache/modelscope/`）；之后驻留内存复用
- **版本提示**：新版 CLI 是 `mineru`（官方 MinerU 3.x；`magic-pdf` 旧包名是第三方 fork，不要装），worker 用的是 `mineru -p ... -o ... --backend pipeline`

## 大模型路线等效约束与审查（用户选择「直接走大模型」时，照样全部执行）

不安装本地模型、由主模型逐页读 PDF 渲染图重建 Markdown 时，产出必须等价于本 skill 的产出标准，**不能因为"用了大模型"就省任何一步**：

- **逐页阅读**：PDF 按页渲染为图片后逐页读完（禁止只读文本层或抽样几页），页面数、章节、公式、表格、图题表题一个都不能少。
- **图片**：所有非公式图片（框架图、流程图、实验图、示意图等）导出到 `images/`（内容哈希命名），正文用 `![](images/<hash>.png)` 引用，图题紧随图片；每张图写 `<图名>.txt` 描述（`[类别]` / `[内容]` / `[关联]` 三段，纯描述不做分析），`formula_*.png` 除外。
- **表格**：一律转写为 Markdown `|xxx|` 表格，行列与原文一致、数值逐格核对，合并单元格用 `(跨N行)` / `(跨N列)` 标注；不得把表格压成段落、图片或摘要。
- **公式**：一律 LaTeX（行内 `$...$`、独立 `$$...$$`），保留原文编号（`\tag{n}`）；符号、上下标、花体（`\mathcal`、`\mathbb`）与原文一致，不得用截图代替公式。
- **不丢不增**：标题、作者、脚注、致谢、附录、参考文献、图题表题都要在；不做总结式改写、不补写原文没有的内容。
- **乱码检查**：产出中不得出现 `♂`、`®`、`✂` 这类符号乱码、`�`（U+FFFD 替换字符）或未填充的模板占位符，出现即回炉重做。
- **交付前自动审查（硬门禁，必须实际运行并保留输出）**：
  - 走 paper2forest 主流程时运行 `paper_forest` `action:"audit", forestId:"<id>", pagesRead:<实际逐页阅读的 PDF 页数>`；
  - 不经过主流程时直接跑：`node <skillDir>/scripts/audit.mjs --en <en.md> --zh <zh_zh.md> --pdf <pdf> --pages-read <N>`（`--no-pdf` / `--allow-missing-zh` 仅在对应情形显式使用）；
  - 输出必须为 `通过`（`ok:true`，0 失败）。任何 FAIL → 修复后重跑；**审查未通过不得交付、不得声称完成**；
  - 检查覆盖：乱码/占位符（`♂®✂�`/TODO/省略等）、图片·表格·公式·标题·参考文献的中英一一对应、中文篇幅与汉字密度、PDF 页数·图数·表数·公式数对账、`pagesRead` 声明、基线与回归保护（低于该森林既有交付基线即 FAIL）；
  - 汇报：审查通过（N 项）及关键指标（页数/图/表/公式/参考文献/中英字符数）；
  - 结构：主流程目标森林通过校验（`validate.mjs`/`mdcheck.mjs` 对目标森林无 FAIL；若 `paper_forest validate` 因**其它**森林既有问题返回全局 `ok:false`，须在汇报中注明并单独校验目标森林通过）。

## 详细文档

- `docs/faq.md` — 常见问题（OOM/CPU/离线/网络源等）
