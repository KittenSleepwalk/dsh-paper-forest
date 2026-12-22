#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Path/environment resolution shared by all scripts in this skill.

运行时路径配置由首次安装/登记时 setup.py 写入（不随插件目录同步/升级被覆盖）：
  1. 环境变量 MINERU_CONFIG 指向的文件（优先级最高）
  2. <DSH_HOME>/paper-forest/mineru-env.json（DSH_HOME 未设置时 ~/.dsh）
  3. 只读回退旧版配置：技能根 ../config.json（仅当含 environments.mineru_root）
     → 旧版 ~/.agents 技能目录下的 mineru-latex-ocr/config.json

插件内的 config.json 只是模型清单模板，不含任何机器路径；缺配置时不再猜测
任何默认安装目录，必须由 setup.py --root <安装目录> 写入。
"""
import argparse
import json
import os
import subprocess
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SKILL_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, ".."))
CONFIG_FILENAME = "mineru-env.json"
DEFAULT_MODELS = {
    "mineru": {"dir": "mineru"},
    "latex_ocr": {"dir": "latex_ocr"},
}


class ConfigError(Exception):
    """配置文件缺失/格式错误。"""


def dsh_home():
    return os.environ.get("DSH_HOME") or os.path.join(os.path.expanduser("~"), ".dsh")


def user_config_path():
    return os.path.join(dsh_home(), "paper-forest", CONFIG_FILENAME)


def target_config_path():
    """setup.py 写入配置时使用的路径（尊重 MINERU_CONFIG 显式覆盖）。"""
    env = os.environ.get("MINERU_CONFIG")
    if env:
        return os.path.abspath(_expand(env))
    return user_config_path()


def legacy_config_paths():
    home = os.path.expanduser("~")
    return [
        os.path.join(SKILL_ROOT, "config.json"),
        os.path.join(home, ".agents", "skills", "mineru-latex-ocr", "config.json"),
    ]


def _expand(value):
    if not isinstance(value, str):
        return value
    return os.path.expandvars(os.path.expanduser(value))


PATH_ENV_KEYS = ("mineru_root", "venv_python", "models_dir", "output_dir", "mineru_config", "cache_dir")


def _expand_paths(cfg):
    env = cfg.get("environments")
    if isinstance(env, dict):
        for key, value in list(env.items()):
            if not isinstance(value, str):
                continue
            if key in PATH_ENV_KEYS:
                env[key] = os.path.normpath(_expand(value))
            else:
                env[key] = _expand(value)
    models = cfg.get("models")
    if isinstance(models, dict):
        for entry in models.values():
            if isinstance(entry, dict) and isinstance(entry.get("dir"), str):
                entry["dir"] = _expand(entry["dir"])
    return cfg


def _read_json(path):
    try:
        with open(path, encoding="utf-8-sig") as f:
            data = json.load(f)
    except Exception as exc:  # noqa: BLE001 - 统一转成可读的配置错误
        raise ConfigError(f"无法读取配置 {path}: {exc}")
    if not isinstance(data, dict):
        raise ConfigError(f"配置格式错误（应为 JSON 对象）: {path}")
    return _expand_paths(data)


def template_config():
    """随插件发布的 config.json 模板（仅模型清单 + 默认下载源）。"""
    models = dict(DEFAULT_MODELS)
    source = "modelscope"
    try:
        tpl = _read_json(os.path.join(SKILL_ROOT, "config.json"))
    except ConfigError:
        tpl = {}
    if isinstance(tpl.get("models"), dict) and tpl["models"]:
        models = tpl["models"]
    defaults = tpl.get("defaults")
    if isinstance(defaults, dict) and isinstance(defaults.get("model_source"), str):
        source = defaults["model_source"]
    return {"models": models, "model_source": source}


def _configured(cfg):
    env = cfg.get("environments") if isinstance(cfg, dict) else None
    return isinstance(env, dict) and bool(env.get("mineru_root"))


def resolve_config():
    """返回 (config_path, source, config)。

    source 取值：env / user / legacy / none。非法配置抛 ConfigError。
    """
    env = os.environ.get("MINERU_CONFIG")
    if env:
        path = os.path.abspath(_expand(env))
        if not os.path.exists(path):
            raise ConfigError(f"MINERU_CONFIG 指向的配置文件不存在: {path}")
        return path, "env", _read_json(path)
    path = user_config_path()
    if os.path.exists(path):
        return path, "user", _read_json(path)
    for legacy in legacy_config_paths():
        if not os.path.exists(legacy):
            continue
        try:
            cfg = _read_json(legacy)
        except ConfigError:
            continue
        if _configured(cfg):
            return legacy, "legacy", cfg
    return path, "none", {"environments": {}, "models": template_config()["models"]}


# ---------------- module state ----------------
CONFIG_PATH = None
CONFIG_SOURCE = "none"
CONFIG_ERROR = None
CONFIG = {}
ENV = {}
_APPLIED_ENV = {}


def _initial_load():
    global CONFIG_PATH, CONFIG_SOURCE, CONFIG_ERROR, CONFIG, ENV
    try:
        path, source, cfg = resolve_config()
        CONFIG_PATH, CONFIG_SOURCE, CONFIG_ERROR, CONFIG = path, source, None, cfg
    except ConfigError as exc:
        CONFIG_PATH, CONFIG_SOURCE, CONFIG_ERROR = user_config_path(), "error", str(exc)
        CONFIG = {"environments": {}, "models": template_config()["models"]}
    ENV = CONFIG.get("environments", {}) or {}


_initial_load()


def activate_config(cfg, path=None):
    """setup.py 写入新配置后切换当前进程的模块状态与缓存环境变量。"""
    global CONFIG, ENV, CONFIG_ERROR, CONFIG_PATH, CONFIG_SOURCE
    CONFIG = cfg if isinstance(cfg, dict) else {}
    ENV = CONFIG.get("environments", {}) or {}
    CONFIG_ERROR = None
    if path:
        CONFIG_PATH = path
        CONFIG_SOURCE = "user" if os.path.abspath(path) == os.path.abspath(user_config_path()) else "env"
    _apply_cache_env(override=True)


def get(key, default=""):
    return ENV.get(key, default)


def configured():
    return bool(ENV.get("mineru_root"))


def mineru_root():
    return ENV.get("mineru_root", "")


def venv_python():
    if ENV.get("venv_python"):
        return ENV["venv_python"]
    root = mineru_root()
    if not root:
        return ""
    if os.name == "nt":
        return os.path.join(root, "venv", "Scripts", "python.exe")
    return os.path.join(root, "venv", "bin", "python")


def models_dir():
    if ENV.get("models_dir"):
        return ENV["models_dir"]
    root = mineru_root()
    return os.path.join(root, "models") if root else ""


def output_dir():
    if ENV.get("output_dir"):
        return ENV["output_dir"]
    root = mineru_root()
    return os.path.join(root, "output") if root else ""


def mineru_config():
    if ENV.get("mineru_config"):
        return ENV["mineru_config"]
    root = mineru_root()
    return os.path.join(root, "mineru.json") if root else ""


def cache_dir():
    if ENV.get("cache_dir"):
        return ENV["cache_dir"]
    root = mineru_root()
    return os.path.join(root, "cache") if root else ""


def model_dir(model_key):
    models = CONFIG.get("models") or {}
    entry = models.get(model_key) if isinstance(models, dict) else None
    name = entry.get("dir", model_key) if isinstance(entry, dict) else model_key
    base = models_dir()
    return os.path.join(base, name) if base else ""


def venv_exists():
    python = venv_python()
    return bool(python) and os.path.isfile(python)


def run_in_venv(args, **kwargs):
    """所有模型调用统一经 venv python 执行，主进程从不直接 import 模型。"""
    env = dict(kwargs.get("env") or os.environ)
    if CONFIG_PATH:
        # 让 venv 内的 worker 与主进程读同一份配置（即使配置来自旧版回退或 MINERU_CONFIG）
        env.setdefault("MINERU_CONFIG", CONFIG_PATH)
    return subprocess.run([venv_python()] + list(args), check=kwargs.get("check", True),
                          capture_output=kwargs.get("capture_output", False),
                          env=env,
                          cwd=kwargs.get("cwd", None))


def _apply_cache_env(override=False):
    """把 modelscope / huggingface / torch 缓存重定向到配置的 cache_dir。

    必须在 import 任何模型库之前调用；未配置时不设置任何缓存变量。
    override=True 仅覆盖本模块此前设置过的值，不动用户显式设置的环境变量。
    """
    if not configured():
        return
    cdir = cache_dir()
    if not cdir:
        return
    values = {
        "MODELSCOPE_CACHE": os.path.join(cdir, "modelscope"),
        "HF_HOME": os.path.join(cdir, "hf"),
        "HUGGINGFACE_HUB_CACHE": os.path.join(cdir, "hf"),
        "TORCH_HOME": os.path.join(cdir, "torch"),
        "XDG_CACHE_HOME": cdir,
        "MINERU_TOOLS_CONFIG_JSON": mineru_config(),
    }
    for key, value in values.items():
        current = os.environ.get(key)
        if current is None or (override and current == _APPLIED_ENV.get(key)):
            os.environ[key] = value
            _APPLIED_ENV[key] = value


def _nonempty_dir(path):
    try:
        return bool(path) and os.path.isdir(path) and any(os.scandir(path))
    except OSError:
        return False


def config_problem():
    """未配置/配置错误时的说明文字，正常时返回空串。"""
    if CONFIG_ERROR:
        return CONFIG_ERROR
    if not configured():
        return (f"未配置本地模型位置（配置文件：{user_config_path()}）："
                f"首次安装运行 setup.py --root <MinerU 安装目录>；"
                f"已有安装运行 setup.py --register-only --root <已有 MinerU 安装目录> 登记")
    return ""


def check():
    """返回配置与本地模型环境检查结果（配置路径、来源、环境、问题列表）。"""
    problems = []
    problem = config_problem()
    if problem:
        problems.append(problem)
    elif configured():
        if not venv_exists():
            problems.append(f"未检测到 venv（{venv_python()}）")
        cfg_file = mineru_config()
        if not os.path.isfile(cfg_file):
            problems.append(f"未检测到 mineru.json（{cfg_file}）")
        cdir = cache_dir()
        has_models = (
            _nonempty_dir(model_dir("mineru"))
            or _nonempty_dir(os.path.join(cdir, "modelscope"))
            or _nonempty_dir(os.path.join(cdir, "hf"))
        )
        if not has_models:
            problems.append(f"未检测到已下载的模型权重（{models_dir()} / {cdir}）")
    return {
        "config_path": CONFIG_PATH or user_config_path(),
        "config_source": CONFIG_SOURCE,
        "configured": configured(),
        "environments": {k: v for k, v in ENV.items()},
        "problems": problems,
        "ok": not problems,
    }


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except Exception:  # noqa: BLE001 - 老式流可能没有 reconfigure
            pass
    parser = argparse.ArgumentParser(description="显示 mineru-latex-ocr 本地模型配置与检查结果")
    parser.add_argument("--show", action="store_true", help="显示配置路径与路径检查（默认行为）")
    parser.add_argument("--json", action="store_true", help="以 JSON 输出（供技能/测试读取）")
    args = parser.parse_args(argv)
    result = check()
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(f"config   : {result['config_path']} (source={result['config_source']})")
        if not result["configured"] and not result["problems"]:
            print("configured: false")
        for key, value in result["environments"].items():
            print(f"{key:14s}: {value}")
        if result["problems"]:
            print("problems :")
            for item in result["problems"]:
                print(f"  - {item}")
        else:
            print("status   : OK")
    return 0 if result["ok"] else 1


# 必须在任何模型库被 import 之前执行（env_config 总是最先被 import）
_apply_cache_env()

if __name__ == "__main__":
    sys.exit(main())
