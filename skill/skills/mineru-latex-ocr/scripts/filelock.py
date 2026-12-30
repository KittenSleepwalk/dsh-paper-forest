#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""跨进程文件锁与原子写工具（仅标准库）。

- 非阻塞独占锁：Windows 用 msvcrt.locking，POSIX 用 fcntl.flock；
  进程退出时操作系统自动释放，不会留下死锁。
- 可选超时阻塞获取（用于公式缓存这类短临界区）。
- 原子写：同目录临时文件 + os.replace，避免读到半截 JSON/文本。
"""
import json
import os
import tempfile
import time

if os.name == "nt":
    import msvcrt
else:
    import fcntl


class LockTimeout(Exception):
    """在超时时间内没有拿到锁。"""


class FileLock:
    def __init__(self, path):
        self.path = path
        self._fh = None

    def acquire(self):
        """非阻塞获取；成功返回 True，被占用返回 False。"""
        if self._fh is not None:
            return True
        parent = os.path.dirname(os.path.abspath(self.path))
        os.makedirs(parent, exist_ok=True)
        fh = open(self.path, "a+b")
        try:
            if os.name == "nt":
                # msvcrt.locking 锁定从当前位置开始的 N 字节；先确保文件非空
                fh.seek(0, os.SEEK_END)
                if fh.tell() == 0:
                    fh.write(b"\0")
                    fh.flush()
                fh.seek(0)
                msvcrt.locking(fh.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            fh.close()
            return False
        self._fh = fh
        return True

    def acquire_blocking(self, timeout=60.0):
        deadline = time.time() + max(0.0, float(timeout))
        while True:
            if self.acquire():
                return True
            if time.time() >= deadline:
                raise LockTimeout(f"等待文件锁超时（{timeout}s）: {self.path}")
            time.sleep(0.05)

    def release(self):
        if self._fh is None:
            return
        fh, self._fh = self._fh, None
        try:
            if os.name == "nt":
                fh.seek(0)
                msvcrt.locking(fh.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                fcntl.flock(fh.fileno(), fcntl.LOCK_UN)
        except OSError:
            pass
        finally:
            try:
                fh.close()
            except OSError:
                pass

    def __enter__(self):
        if not self.acquire():
            raise BlockingIOError(f"文件锁已被占用: {self.path}")
        return self

    def __exit__(self, exc_type, exc, tb):
        self.release()
        return False


def is_locked(path):
    """探测锁当前是否被其他进程持有（短暂探测后立即释放）。"""
    lock = FileLock(path)
    if lock.acquire():
        lock.release()
        return False
    return True


def atomic_write_text(path, text):
    """同目录临时文件 + os.replace 原子写入文本。"""
    path = os.path.abspath(path)
    folder = os.path.dirname(path)
    os.makedirs(folder, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=".tmp-", suffix=".part", dir=folder)
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
            f.flush()
            try:
                os.fsync(f.fileno())
            except OSError:
                pass
        os.replace(tmp, path)
    except Exception:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise
    return path


def atomic_write_json(path, obj, indent=2):
    return atomic_write_text(path, json.dumps(obj, ensure_ascii=False, indent=indent) + "\n")


def read_json(path, default=None):
    """容错读取 JSON；文件不存在或损坏返回 default。"""
    try:
        with open(path, encoding="utf-8-sig") as f:
            data = json.load(f)
        return data
    except Exception:
        return default
