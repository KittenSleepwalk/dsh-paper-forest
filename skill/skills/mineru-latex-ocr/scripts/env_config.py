# -*- coding: utf-8 -*-
"""Path/environment resolution shared by all scripts in this skill.

所有路径统一从 skill 根目录 config.json 解析，调用时不再向外部申请读写权限。
优先级：
  1. 环境变量 MINERU_CONFIG 指向的 config.json
  2. skill 根目录 ../config.json（默认）
"""
import json
import os
import subprocess
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULTS = {
    "environments": {
        "mineru_root": "~/.agents/skills/mineru-latex-ocr/tools/MinerU",
        "venv_python": "~/.agents/skills/mineru-latex-ocr/tools/MinerU/venv/Scripts/python.exe",
        "models_dir": "~/.agents/skills/mineru-latex-ocr/tools/MinerU/models",
        "output_dir": "~/.agents/skills/mineru-latex-ocr/tools/MinerU/output",
        "mineru_config": "~/.agents/skills/mineru-latex-ocr/tools/MinerU/mineru.json",
        "model_source": "modelscope",
    }
}


def _default_config_path():
    env = os.environ.get("MINERU_CONFIG")
    if env and os.path.exists(env):
        return env
    parent = os.path.join(SCRIPT_DIR, "..", "config.json")
    if os.path.exists(parent):
        return parent
    return None


def load_config():
    path = _default_config_path()
    if not path:
        return DEFAULTS
    try:
        cfg = json.load(open(path, encoding="utf-8"))
        # 允许 config.json 用 ~ 表示用户目录，避免把某一台机器的绝对路径写死。
        for section in cfg.values():
            if isinstance(section, dict):
                for key, value in list(section.items()):
                    if isinstance(value, str) and value.startswith("~"):
                        section[key] = os.path.expanduser(value)
        return cfg
    except Exception:
        return DEFAULTS


CONFIG = load_config()
ENV = CONFIG.get("environments", {})


def cache_dir():
    default = os.path.join(
        ENV.get("mineru_root", os.path.expanduser(DEFAULTS["environments"]["mineru_root"])), "cache")
    return ENV.get("cache_dir", default)


def _apply_cache_env():
    """把 modelscope / huggingface / torch 缓存全部重定向到 D 盘，禁止写 C 盘。

    必须在 import 任何模型库之前调用（本模块末尾执行）。
    """
    cdir = cache_dir()
    os.environ.setdefault("MODELSCOPE_CACHE", os.path.join(cdir, "modelscope"))
    os.environ.setdefault("HF_HOME", os.path.join(cdir, "hf"))
    os.environ.setdefault("HUGGINGFACE_HUB_CACHE", os.path.join(cdir, "hf"))
    os.environ.setdefault("TORCH_HOME", os.path.join(cdir, "torch"))
    os.environ.setdefault("XDG_CACHE_HOME", cdir)
    # mineru 配置文件
    os.environ.setdefault("MINERU_TOOLS_CONFIG_JSON", mineru_config())


get = lambda key, default="": ENV.get(key, default)


def mineru_root():
    return ENV.get("mineru_root", os.path.expanduser(DEFAULTS["environments"]["mineru_root"]))


def venv_python():
    return ENV.get("venv_python",
                   os.path.join(mineru_root(), "venv", "Scripts", "python.exe"))


def models_dir():
    return ENV.get("models_dir", os.path.join(mineru_root(), "models"))


def output_dir():
    return ENV.get("output_dir", os.path.join(mineru_root(), "output"))


def mineru_config():
    return ENV.get("mineru_config", os.path.join(mineru_root(), "mineru.json"))


def model_dir(model_key):
    m = CONFIG.get("models", {}).get(model_key, {})
    name = m.get("dir", model_key)
    return os.path.join(models_dir(), name)


def venv_exists():
    return os.path.isfile(venv_python())


def run_in_venv(args, **kwargs):
    """所有模型调用统一经 venv python 执行，主进程从不直接 import 模型。"""
    cmd = [venv_python()] + list(args)
    return subprocess.run(cmd, check=kwargs.get("check", True),
                          capture_output=kwargs.get("capture_output", False),
                          env=kwargs.get("env", None),
                          cwd=kwargs.get("cwd", None))


# 所有函数定义完成后再重定向缓存到 D 盘
_apply_cache_env()
