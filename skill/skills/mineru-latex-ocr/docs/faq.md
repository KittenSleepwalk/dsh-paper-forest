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

- venv 缺失/提示"未配置本地模型位置" → 看 `python env_config.py --show --json` 的 `problems`；未配置跑 `setup.py --register-only --root <已有安装目录>` 登记，或 `setup.py --root <安装目录>` 首次安装
- 子进程报错 → pdf_pipeline 会打印 mineru/latex_worker 的 stderr 尾部，据此定位
- 清理缓存重跑：删 `output/.formula_cache.json` 和对应 `.bak`
