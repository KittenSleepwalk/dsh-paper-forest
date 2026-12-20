# 安装与恢复（Windows / DSH Desktop）

包名：`@kittensleepwalk/dsh-paper-forest`（改名前叫 `dsh-paper-forest`；脚本会自动清掉旧名遗留）。

## 一句话

**用 `node scripts/link-install.mjs` 安装，不要用插件管理器（`.tgz`）安装。**

## 为什么

DSH 桌面端每次启动都会跑内置插件自愈，其中 `collect_dangling_local_link_deps` 会把 profile 依赖里
`link:` / `file:` 前缀、但**目标不是目录**（判据是 `resolved.is_dir()`）的项当成孤儿删掉，然后打印：

```text
Uninstalling orphaned internal preset plugins: ["dsh-paper-forest"]
Recovery uninstall removed plugin dsh-paper-forest from profile manifest
```

插件管理器装出来的依赖是 `file:.../dsh-paper-forest-1.0.0.tgz` —— tgz 是文件不是目录，
于是每次重启都被这段逻辑清掉：表现就是「安装完 → 重启 → 插件消失」。

`link:` 指向一个**目录**就不会被判成孤儿。

## 为什么 link 中转站而不是开发仓库

也可以 `link:<你的插件目录>`，开发时最省事，但仓库一旦被移动/改名/清理，
目标就不再是目录，孤儿清理会再次把插件删掉 —— 等于把上面的坑换了个触发条件。
所以默认先把仓库同步一份到应用旁的稳定目录（与 `<DSH 根>\@kittensleepwalk\*` 同款布局）：

```text
<DSH 根>\@kittensleepwalk\dsh-paper-forest   ← 中转站（副本）
<DSH 根>\config\profiles\<档案>\node_modules\@kittensleepwalk\dsh-paper-forest
                                                                          ↑ junction 指向中转站
```

profile 只依赖副本，仓库随便动。

## 用法

```powershell
cd <插件目录>

node scripts/link-install.mjs                  # 同步中转站 + 装进活跃档案（默认 master）
node scripts/link-install.mjs --profile master # 指定档案
node scripts/link-install.mjs --dry-run        # 只看状态，不改文件
node scripts/link-install.mjs --no-stage       # 开发模式：直接 link 本仓库（不复制）
node scripts/link-install.mjs --staging D:\x\y # 自定义中转站位置
```

脚本做的事（幂等，重复跑只会增量同步中转站）：

1. 仓库 → 中转站镜像（覆盖同名文件、删掉已删除的条目，忽略 `node_modules` / `.git` / `*.bak-*`）；
2. profile `package.json`：`"@kittensleepwalk/dsh-paper-forest": "link:<中转站>"` + 追加进 `dsh.profile.bundles`；
3. profile `pnpm-lock.yaml`：补 importer 的 `specifier` / `version` 两行（`link:` 不进 packages 段，不触发供应链校验）；
4. profile `node_modules\@kittensleepwalk\dsh-paper-forest` → junction 指向中转站（必要时自动重定向）。

改 profile 文件前会备份成 `package.json.bak-<时间戳>` / `pnpm-lock.yaml.bak-<时间戳>`。

## 装完怎么确认

```powershell
# 1) 四项状态应全 ok
node scripts/link-install.mjs --dry-run

# 2) 从档案目录里能解析到插件
cd "<DSH 根>\config\profiles\master"
node --input-type=module -e "const m = await import('@kittensleepwalk/dsh-paper-forest'); console.log(m.name, typeof m.apply)"
```

重启 DSH 后看日志，应出现 `[paper-forest] ready; library=...`：

```powershell
Get-Content "<DSH 根>\config\logs\master\dsh-web.log" -Tail 40
```

## 开发循环

HMR 只覆盖 `@kittensleepwalk\*` 那几个仓库，**不包含本仓库**，所以任何改动都要重启才生效：

```powershell
node scripts/link-install.mjs            # 同步中转站
# 然后重启 DSH
```

想省掉同步这一步（接受「仓库被移动后插件会被清掉」的风险）：`--no-stage`。

## 出事怎么恢复

1. 跑 `node scripts/link-install.mjs --dry-run` 看是哪一项掉了；
2. 直接跑一次 `node scripts/link-install.mjs` 让它补齐（会先备份）；
3. 如果 `node_modules` 入口被换成了真实目录（别人手工拷贝过），加 `--force` 才会替换；
4. 要回到手工状态：删掉 profile 里 `node_modules\@kittensleepwalk\dsh-paper-forest`、`package.json` 的依赖与 bundles 项、
   lockfile 里那三行，或用最近的 `.bak-<时间戳>` 覆盖回去。

## 别做的事

- ❌ 用插件管理器安装本插件（会写回 `file:*.tgz`，下次重启必消失）。
- ❌ 把 `link:` 指向 tgz、单个文件或 `\\网络路径`（判据只认本地目录）。
- ❌ 手工 `pnpm install` 后不管：`link:` 依赖会保留，但 junction 被删掉时插件就不挂载了，重跑脚本即可。
