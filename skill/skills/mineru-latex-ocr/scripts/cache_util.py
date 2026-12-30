#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""公式缓存读写：加锁合并 + 原子写。

多个进程/旧调用可能共享同一份公式缓存（默认 <output_root>/.formula_cache.json）：
读取无需锁（写入是原子替换），写入时先持有 <cache>.lock，重读磁盘最新内容再合并，
避免后写覆盖先写导致别人的条目丢失。
"""
import json

from filelock import FileLock, atomic_write_text

CACHE_LOCK_TIMEOUT = 60.0


def read_cache(path):
    if not path:
        return {}
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except Exception:
        return {}
    return data if isinstance(data, dict) else {}


def merge_cache(path, new_entries, timeout=CACHE_LOCK_TIMEOUT):
    """把 new_entries 合并进缓存文件（新值优先），返回合并后的字典。"""
    if not path:
        return dict(new_entries or {})
    lock = FileLock(path + ".lock")
    lock.acquire_blocking(timeout)
    try:
        merged = read_cache(path)
        merged.update(new_entries or {})
        atomic_write_text(path, json.dumps(merged, ensure_ascii=False))
        return merged
    finally:
        lock.release()
