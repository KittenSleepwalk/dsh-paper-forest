# 常见问题 FAQ

## 1. 显存不足（OOM）

MinerU pipeline 后端 + LaTeX_OCR，8GB 显存基本可跑。显存 <8GB：
- `pdf_pipeline.py --device cpu`（约 2~3 分钟/页，稳定适合批量）
- 大数据量先分卷 PDF 再逐份跑

## 2. 无 GPU / 不想装 CUDA 版 torch

- `--device cpu`；setup.py 装的是 cu128 版 torch，纯 CPU 用户可手动改 `setup.py` 里 `TORCH_INDEX` 或用 `--index-url https://download.pytorch.org/whl/cpu`
- 首次下载 torch 慢是正常的（~2.5GB），uv 有缓存，重跑会续传

## 3. 模型下载到哪里 / 怎么改

- MinerU 模型：`<用户指定路径>\MinerU\models\mineru\`（从 modelscope 的 OpenDataLab/PDF-Extract-Kit-1.0 下载）
- LaTeX_OCR：`<用户指定路径>\MinerU\models\latex_ocr\`
- 换源：`setup.py --source huggingface`，或在 `mineru.json` 改 `model-source`
- 全改路径：编辑运行时配置 `<DSH_HOME>/paper-forest/mineru-env.json` 的 `environments`（`DSH_HOME` 未设置时为 `~/.dsh`；或用 `MINERU_CONFIG` 指定别的文件），或换目录后重跑 `setup.py --root <新目录>`（已有安装只登记用 `--register-only --root <已有目录>`），所有脚本自动跟随
- 运行时配置在首次安装/登记时由 `setup.py` 写入，插件内 `config.json` 只是模型清单模板；旧版 skill 根 `config.json` 仅作只读回退，命中后运行 `setup.py --register-only --root <已有安装目录>` 迁入

## 4. 模型下载失败（网络）

- modelscope 国内一般通畅；失败可换 huggingface 源重跑 setup
- 离线环境：把权重预置到 `models/mineru/` 和 `models/latex_ocr/` 即可

## 5. 只想重跑公式精修

```bash
python pdf_pipeline.py --pdf paper.pdf --skip-mineru
```

MD5 缓存命中跳过已识别公式，原 md 自动备份 `.bak`。

## 6. 首次运行慢

首次模型下载 1~3GB。之后权重驻留内存（worker 进程内复用），速度正常。

## 7. 公式识别乱码/低质量

- 模糊公式先超分（cv2.dnn_superres + ESPCN）再送 LaTeX_OCR
- 多行 `\begin{align}` 支持有限，必要时分块截图
- 仍不行 → 直接看 `images/` 原图人工修正该条

## 8. 调用报错排查

- venv 缺失/提示"未配置本地模型位置" → 看 `python env_config.py --show --json` 的 `state`/`problems`/`warnings`；`state=missing` 才需要询问用户安装/登记（`setup.py --register-only --root <已有安装目录>` 或 `setup.py --root <安装目录>`）
- `state=installing`（解析/安装退出码 3）→ 另一个会话正在运行 `setup.py`（持有 `<mineru_root>/.paper-forest/setup.lock`），等它结束、复核 `state` 为 `ready` 后再继续；不要重复安装，也不要以为"模型没下载"而重新询问用户
- `state=failed` → 上次安装失败/中断，`state_message` 里有原因；修复后重跑 `setup.py`（已有完整安装可 `--register-only` 重新校验登记）
- 子进程报错 → pdf_pipeline 会打印 mineru/latex_worker 的 stderr 尾部，据此定位
- 清理缓存重跑：删 `output/.formula_cache.json` 和对应 `.bak`
- 队列问题 → 看 `<mineru_root>/.paper-forest/queue/worker.log`；`pdf_pipeline.py status --session <会话> --json` 可看任务处于 `pending/running/done` 与当前阶段；不要手动删队列文件或杀 worker

## 9. 多个会话同时解析不同论文会发生什么

不会并发跑模型，也不会因为别的会话在用模型就报"没有模型"或要求重新下载。所有会话的本地解析任务进入 `<mineru_root>/.paper-forest/queue/`，由单个 worker 串行处理：

- **排队 + 按会话轮转**：同一会话连续提交多篇时，其他会话的任务会插在中间（每会话每次只领一篇），避免一个会话长时间占住模型；只有一个会话时就是连续处理。
- **逐个取结果**：`submit` 立即返回任务号；`wait --session <会话> --timeout 60 --json` 每次取走一个已完成结果（按完成时间最早优先），完成后即可开始该 PDF 的后续环节，不必等整批。取走后记录删除；再 `wait` 若返回退出码 2，表示任务号不存在或结果已被取走，可用 `status` 核对。
- **超时不是失败**：`wait` 超时返回退出码 3，任务仍在排队/处理，继续轮询即可。
- **worker 空闲退出**：默认空闲 10 分钟退出，下次 `submit` 自动拉起；启动时会把上次异常中断的 `running` 任务放回队列（超过 3 次尝试判 `failed`）。
- **输出隔离**：每个任务写到 `<output>/<task_id>/attempt-<n>/`，同名 PDF 不同会话/不同目录不会互相覆盖。
- **模型安装也互斥**：一个会话安装时，其他会话看到 `state=installing`（`submit`/`setup` 退出码 3），等安装完成即可，不会重复下载。
- **失败判定**：MinerU 失败或无 md → `failed`；md 已产出但公式/表格/图片描述阶段失败 → `partial`（`wait` 退出码 4），细节见结果的 `stages[].error`。
