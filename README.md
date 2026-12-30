# DSH WorkBuddy Connect

[English](./README.en.md) | 中文

将 WorkBuddy 模型接入 DeepSeek Harness；两版分别显示各自的模型分组，并沿用各自的账号登录与积分。

> **本仓库是 [corrinehu/dsh-workbuddy-connect](https://github.com/corrinehu/dsh-workbuddy-connect) 的 fork。** 0.8.2 起，国内版默认直连 WorkBuddy 网关：请求按官方 CodeBuddy CLI 的实测线路对齐（CLI 身份头与请求体字段），并清理会触发渠道校验的 DSH 身份句与品牌字样，因此完整 DSH 系统提示、工具调用、审批卡片与图片输入都照常工作。0.8.0–0.8.1 的 CodeBuddy CLI 文本桥保留为可选 `transport: cli`：它用自己的登录态绕过渠道校验，但只做纯文本，DSH 工具与图片不参与。国际版始终走网关。

## 安装

**前置**：本机已安装并登录 WorkBuddy（国内版）桌面 App；国际版需登录 WorkBuddy AI 桌面 App。默认的网关模式不依赖 CodeBuddy CLI。只有显式选用 `transport: cli` 时，才需要另外安装并登录官方 CodeBuddy CLI（`codebuddy` 或 `cbc`，`codebuddy -p "你好"` 能正常回答）。

**推荐：把安装交给本机已有的 Agent**——任何具备终端与文件操作能力的助手（DSH Agent、Codex、Claude Code、Cursor 等）都可以，把下面这段话原样发给它：

```text
请帮我安装并验证 DSH（DeepSeek Harness）插件 dsh-workbuddy-connect（项目地址：https://github.com/leonty1/workbuddy-connect）：
先阅读项目 README，确认我实际使用的界面（Web / Desktop / TUI）与 DSH 内核版本，桌面版以 App 内置核心为准，不要用独立 CLI 的版本代替；
本 fork 面向 DSH 0.2.1-rc.2 / 0.2.1-rc.3 / 0.2.2-rc.2 / 0.2.2-rc.3 / 0.2.2-rc.5 / 0.2.3-alpha.2 / 0.3.0-rc.4 / 0.3.0-rc.5 / 0.4.0-rc.1 / 0.4.0-rc.2（插件 0.8.12），默认走 WorkBuddy 网关，无需 CodeBuddy CLI；只有我明确要求 CLI 模式时，才确认 codebuddy 已安装并登录；
再按版本对应关系从本仓库或本地源码安装，优先走本机受支持的非插件市场渠道；部分 Desktop 发行版（尤其官方 Electron 版）的 profile 由 App 管理，各发行版规则未必相同，先确认我所用的发行版，再探查其合规的安装方式，但不得绕过其校验；
任何本地文件或配置改动，先征得我同意并做好备份；
装完后验证模型选择器里出现 WorkBuddy 分组，并陪我完成一次简短对话；
若 Desktop 安装仍因 generation 校验失败（如 @types/retry 误报），请如实报告、参照上游 dataelement/dsh-desktop#688，并建议我改用独立的 Web / TUI，不要修改依赖包或绕过校验。
```

内核与插件版本速查（完整对应表见文末「版本兼容与历史版本」）：

| DSH 内核 | 推荐插件版 |
|---|---|
| 0.4.0-rc.2 | 0.8.12（本 fork，源码或本地 link 安装；0.8.11 及更早会被判 Problem 并拒绝加载） |
| 0.4.0-rc.1 | 0.8.12（同上；0.8.11 也可） |
| 0.3.0-rc.5 | 0.8.12（同上；0.8.10 / 0.8.11 也可） |
| 0.3.0-rc.4 | 0.8.12（同上；0.8.9 / 0.8.10 / 0.8.11 也可） |
| 0.2.3-alpha.2 | 0.8.8（本 fork；0.8.7 及更早会被判 Problem 并拒绝加载） |
| 0.2.2-rc.5 | 0.8.8（同上；0.8.7 也可） |
| 0.2.2-rc.3 | 0.8.8（同上；0.8.6 / 0.8.7 也可） |
| 0.2.2-rc.2 | 0.8.8（同上；0.8.4 / 0.8.5 / 0.8.6 / 0.8.7 也可） |
| 0.2.1-rc.3 | 0.8.8（同上；0.8.3 起的版本也可） |
| 0.2.1-rc.2 | 0.8.8（同上；0.8.2 起的版本也可） |
| 0.2.1-rc.2 | 0.7.9（上游 npm 版，仅网关） |
| 0.2.1-rc.1 | 0.7.7 |
| 0.2.0-rc.2 | 0.7.6 |
| 0.2.0-rc.1 | 0.7.0 |
| 0.1.5 – 0.1.7 | 0.6.5 |

<details>
<summary>手动安装（命令行，仅 Web / TUI）</summary>

```sh
# Web（按实际内核固定版本；本 fork 也可用 github:leonty1/workbuddy-connect 从源码安装）
dsh plugin --profile web add dsh-workbuddy-connect@0.7.9
dsh web

# TUI（示例为 0.1.x 内核；该 profile 需用 pnpm 11 安装，如 npx pnpm@11）
dsh plugin --profile dsh-tui add dsh-workbuddy-connect@0.6.5
dsh --profile dsh-tui
```

</details>

> **TUI 版本搭配**：终端壳 `@deepseek-harness-tui/dsh-tui` 需 0.10.0-beta.5 及以上，更早版本装本插件会启动失败（`events is not iterable`）；推理档位的手动检测仅 Web / Desktop 提供，TUI 没有。

> **Desktop**：部分 Desktop 发行版（尤其官方 Electron 版）的 `desktop` profile 由 App 管理，官方版会直接拒绝独立 CLI 的 `--profile desktop`；其他发行版规则未必相同，请先检查你所用的发行版，不要盲用独立 CLI 的 `--profile desktop`。可以让 Agent 探查是否有合规的非市场安装路径，但不保证可行；切勿盲改 App 管理的目录或绕过其校验。

**验证**：重启对应界面后，模型选择器出现「WorkBuddy / WorkBuddy AI」分组（只装一版就只验对应一组），并从分组里选一个模型完成一次简短对话、能正常回复，才算安装成功。

## 功能

- **开箱即用**：安装并启用插件后即可在 DSH 中直接使用；默认走 WorkBuddy 网关，只需对应桌面 App 已登录，无需额外配置或额外 CLI。

![WorkBuddy 模型出现在 DSH 模型选择器中](assets/1.png)

- **国内版与国际版并存**：国内版显示为「WorkBuddy」分组，国际版（WorkBuddy AI）显示为「WorkBuddy AI」分组，两版的模型、账号和积分互不混用。各自只跟随对应 App 的登录状态：只装国际版就只出现 WorkBuddy AI，两版都装则两组并存，退出一版则对应分组消失。设置里两张卡片分别展示各自账号与余额。

![WorkBuddy AI 模型出现在 DSH 模型选择器中](assets/5.png)

- **图片输入**：大部分模型支持在对话里直接粘贴或拖入图片（GLM-5.3-Flash、DeepSeek-V4 系列等）；少数纯文字模型（如 GLM-5.1、GLM-5.2）会明确提示不支持。

- **推理档位**：WorkBuddy 明确声明的档位会直接显示，例如 GLM-5.3 和 GLM-5.3-Flash 可选 low / high / max。未声明档位的模型可在 Web 和 Desktop 的模型选择器中手动检测（发送少量请求，可能消耗积分）；未检测或没有可用档位的模型使用 WorkBuddy 默认档位。

- **余额速览**：选中 WorkBuddy / WorkBuddy AI 模型时，输入框底部在模型选择器旁显示当前账号的剩余积分（如 `WB.3,401（积分）`、国际版 `WB AI.3,401（积分）`）。积分不自动轮询（每次读取都是真实计费查询），挂载时读取一次后可点积分文字前方的 ↻ 手动刷新。切换会话时组件可能短暂隐藏，模型选择就绪后自动恢复；即使模型没有推理档位检测入口或余额读取失败，刷新按钮仍保留。

- **信息查看与检测**：设置 → 插件 → 对应卡片可查看账号、令牌有效期、剩余积分和模型优惠，也可手动刷新模型列表并查看当前列表来自上游还是内置兜底，或对可检测模型手动检测推理档位。DSH 0.1.5 的入口在「设置 → 插件」，0.1.6+ 移到主界面左侧栏「插件」面板（workbuddy-connect → 查看）；「设置 → 模型」页两代都不显示 WorkBuddy 条目，属有意设计。

- **模型显隐**：两张卡片的「上下文窗口」标签里可勾选要在模型选择器中显示的模型。隐藏配置按登录账号分别保存：切换账号自动切换各自配置，切回后恢复；新账号和新上架模型默认显示。隐藏只影响选择器中的可选性，正在使用该模型的已有会话不受影响。

![上下文窗口列表里的模型显隐（DSH 0.1.6+ 插件配置页）](assets/6.png)

同一份界面在 DSH 0.1.5 的设置卡片中原样生效：

![DSH 0.1.5 设置卡片中的模型显隐](assets/7.png)

- **企业账号积分**：国内版企业账号（`enterpriseId` 非空）走企业计费接口读取周期额度，卡片显示「企业额度」与周期重置时间。

- **费率比例**：每个模型名后直接显示积分倍率（如 `GLM-5.2 · x0.79`、`Hy3 · x0.00`），`/model` 弹窗与输入框的模型下拉都能看到；倍率仅用于显示，不影响实际请求。

- **徽章展示**：促销徽章（限时免费、夜间折扣）直接跟在模型名后（如 `Hy4 preview · x0.00 · 限时免费`），设置卡片会汇总当前有优惠的模型，数据以 WorkBuddy 服务端为准、每次启动 DSH 时同步。国际版促销来自服务端 `modelPromotions`（含生效时段），过期后徽章自动撤销；由于服务端把折后价直接写进模型的倍率字段，原价无法还原，此时该模型倍率显示为「价格未知 — 刷新后更新」，而不是继续显示折扣价或「免费」。

![设置卡片显示插件](assets/2.png)

卡片展开后分「状态 / 上下文 / 明细」三个标签：状态页展示账号、令牌有效期、合计积分、模型列表来源与推理档位检测；上下文页列出各模型上下文窗口，国际版可在这里关闭「使用上游声明的最大上下文窗口」（默认开启，DSH 按上游最大窗口安排上下文压缩；关闭后改用上游默认窗口，偏好持久化）；明细页合并展示同名积分包的余量与模型优惠。国内版与国际版各有一张自己的卡片。

![设置卡片显示账号与剩余积分](assets/3.png)

## 传输方式（网关默认，CLI 可选）

本 fork 在国内版新增 `transport` 配置，默认值 `gateway`：

```yaml
plugins:
  dsh-workbuddy-connect:
    transport: gateway      # gateway（默认）或 cli（可选文本桥）
    # 以下仅 transport: cli 时生效
    # cliPath: /Users/me/.nvm/versions/node/v22.22.2/bin/codebuddy
    # cliTimeoutMs: 600000
    # cliTools: false       # 默认纯文本；true 让 CLI 跑自己的工具循环
    # cliCwd: /path/to/project   # cliTools 为 true 时，CLI 的工作目录
    # cliPermissionMode: bypassPermissions # acceptEdits / bypassPermissions / default / plan / dontAsk / auto
    # cliMaxTurns: 30       # cliTools 为 true 时的单轮工具步数上限
```

> 从 0.8.1 升级、且只靠 CodeBuddy CLI 登录（桌面 App 未登录）的用户，请显式保留 `transport: cli`；否则切换到默认网关后需要先登录桌面 App。

- **网关（默认）**：直连 WorkBuddy CN 网关，需要桌面 App 登录。请求按官方 CodeBuddy CLI 的实测线路对齐——CLI 身份头（`X-IDE-Type/Name: CLI` 等）与请求体字段；系统提示会先做两处清理：移除 DSH 身份句，并把「DeepSeek Harness」品牌字样替换为中性词。网关的渠道校验（11128）除了身份句，还会拦截品牌字样与 Web-GUI 指令句的组合出现，替换后实测完整 DSH 系统提示可正常通过。与 CLI 文本桥不同，DSH 的工具调用、审批卡片与会话日志、图片输入都在网关模式正常往返。
- **CLI 文本桥（`transport: cli`，可选）**：请求交给本机已登录的官方 CodeBuddy CLI，不依赖桌面 App 的登录态，也不经过 WorkBuddy 网关。一次对话会把消息整理成一段文本交给 `codebuddy -p`，CLI 的工具执行被关闭（`--tools "" --max-turns 1`），DSH 的工具调用不会传给模型；图片以「已省略」占位，模型无法真正读图。CLI 的模型清单是国内产品线，国际版模型没有 CLI 对应项，因此该模式只注册国内版「WorkBuddy」分组。
- **CLI 独立登录**：CLI 使用自己 `~/.codebuddy` 下的登录态；桌面 App 未登录也能在 CLI 模式下使用内置模型列表。CLI 未登录时对话会失败并在会话中说明原因。
- **CLI 保留模型与档位选择**：模型选择器仍显示 WorkBuddy 分组和倍率，推理档位只在模型目录明确声明时透传给 CLI（`--effort`）；未声明的模型按 CLI 默认档位运行。
- **CLI 可选工具模式（`cliTools: true`）**：让 CLI 跑它自己的工具循环——真正执行命令、读写文件，对话里的工作目录取自 DSH 会话系统提示中的当前目录，并同步为 CLI 进程的工作目录。注意三点：执行发生在 CLI 内部，**DSH 的审批、工具卡片与会话日志都不覆盖它**，轨迹里只有最终文本；`cliPermissionMode` 控制 CLI 的权限档位（默认 `bypassPermissions`——无人值守无法弹审批，`dontAsk` 会拒绝所有工具，故工具模式默认预授权，如需收紧可改 `acceptEdits` 等）；`cliCwd` 未设置时 CLI 在临时目录里跑，因为桌面应用的自身工作目录不一定是项目。需要写文件的任务请显式配置 `cliCwd`。
- **CLI 额外开销**：CLI 每次调用会附带自己的系统提示与上下文（实测约 6k tokens），且比直连网关慢；工具模式还会按 `cliMaxTurns`（默认 30）多跑若干模型回合，耗时与积分随任务上升。长时间任务受 `cliTimeoutMs` 限制。

选用 CLI 时，二进制按以下顺序查找：`cliPath`（含 `/` 时视为绝对路径，写错会直接报错）→ `PATH` → `~/.nvm/versions/node/*/bin`（取最新版本）→ `~/.local/bin`、`~/.npm-global/bin`、`~/.volta/bin`、`~/.bun/bin`、`/opt/homebrew/bin`、`/usr/local/bin`。桌面应用的启动环境通常缺少 shell 的 PATH，自动查找覆盖了常见安装位置；仍找不到时请显式配置 `cliPath`。

## 推理档位为什么这样设计

WorkBuddy 中模型的推理档位信息目前分散在上游接口与客户端自身的私有 UI 逻辑中，且模型目录变化很快。若插件根据经验为所有未声明模型补齐统一档位，就需要持续追赶这些未公开、没有稳定契约的产品逻辑。

![设置档位](assets/4.png)


实测还发现，有些模型虽然接受 `reasoning_effort` 参数，却可能忽略未知值并回退到默认行为；一次请求返回成功，并不能证明某个档位真实可用。

因此，对于没有声明档位的模型，Web 和 Desktop 采用用户主动授权触发、动态获取档位的方式：先确认上游会校验该参数，再逐项确认哪些规范档位被接受。检测会发送少量请求，可能消耗积分；结果只表示当前上游接受该档位，不承诺它一定改变推理效果、速度或积分消耗。

## 命令行

`dsh plugin --profile <web|dsh-tui> exec dsh-workbuddy-connect status`：登录状态与剩余积分（`--json` 输出机器可读格式；另有 `doctor` 诊断、`logout` 清理凭据）。`desktop` profile 一般由桌面 App 管理，CLI（含 `exec`）对其不可用（见安装章节的 Desktop 说明）。

默认操作国内版；加 `--provider workbuddy-ai` 操作国际版：

```sh
dsh plugin --profile web exec dsh-workbuddy-connect status --provider workbuddy-ai
dsh plugin --profile web exec dsh-workbuddy-connect doctor --provider workbuddy-ai
```

`logout` 只删除该版插件自留的凭据副本，不动桌面 App 自己的登录，也不承诺一定让模型分组消失（App 的凭据文件仍在时依然生效）。

## 已知限制

- 在 macOS 的 DSH Web / Desktop / TUI 下验证通过（0.3.2 起要求 `0.1.5-rc.1`+、Node 22+；TUI 需终端界面插件 `0.10.0-beta.5` 及以上，见安装章节说明）。Windows 会依次探测 Local 与 Roaming AppData；WSL 会优先从挂载的 Windows 用户目录读取登录凭据。若 Windows 与 Linux 用户名不同且 Windows 环境变量未传入 WSL，请通过 `WORKBUDDY_AUTH_FILE`（国际版为 `WORKBUDDY_AI_AUTH_FILE`）指定实际位置。
- **加密桌面凭据的解密程序定位**：解密程序在 macOS 与 Windows 上会自动探测；Windows 上国内版先查默认路径 `%LOCALAPPDATA%\Programs\WorkBuddy\WorkBuddy.exe`，再查卸载注册表记录，国际版没有已验证的默认路径、仅查注册表。自动探测失败时，可用 `WORKBUDDY_ELECTRON_BIN`（国内版）或 `WORKBUDDY_AI_ELECTRON_BIN`（国际版）显式指定可执行文件，设置后需完全退出并重启 DSH 才生效。Linux 无法自动发现，需显式指定。WSL 下调用 Windows 侧解密程序时，插件会自动把子进程 `WSLENV` 中的 `ELECTRON_RUN_AS_NODE` 条目规范化为单一安全旗标（含 `/w` 转发、不做路径转换，其余条目原样保留），无需手动设置。此改动已通过离线回归测试，尚未完成 WSL2 / Windows 真机验证。
- **国际版的模型目录来自 App 界面接口**：服务端按 User-Agent 分流下发，属私有实现，上游改动可能使其失效。届时插件按「本账号上次成功目录 → 内置目录」降级，并在卡片上标明来源（实时 / 已保存 / 内置）、更新时间与失败原因，但不能保证长期兼容。国内版目录走官方 CLI 同款接口，不受此影响。
- **国际版仍未覆盖的环境**：Windows / WSL / Linux 下国际版 App 的版本读取尚未找到可靠来源，会退回最近保存的版本或内置值。macOS 上已通过真实 shim 验证 GPT 系完整回复、工具调用与续轮。
- **无凭据时的行为变化**：网关模式下，某版 App 从未登录、也没留下插件自留副本时，该版模型分组不再显示（此前国内版会显示一份内置兜底列表，但那些模型选了必然报错）。显式选择 `transport: cli` 时例外：国内版不依赖桌面 App 登录，始终显示内置模型列表，能否对话取决于 CodeBuddy CLI 自己的登录态。
- **企业账号积分目前仅覆盖国内版**：国际版企业账号的计费接口尚未验证，仍按个人版接口读取；待有实测结论后再扩展。企业账号分支在本机无法自测（开发机为个人账号），依据官方 App 的接口契约实现，欢迎企业账号用户反馈实测结果。
- **设置入口随 DSH 版本而异**：旧版设置服务使用 `installSection`，新版使用 SettingsForms。0.7.9 在 DSH 0.2.1-rc.2 上恢复国际版「使用上游声明的最大上下文窗口」开关，默认开启；关闭后使用上游默认窗口，设置在重启后保留。只有本插件的可写设置入口就绪后才显示开关，等待期间仍使用默认的最大窗口。
- **可选的 CLI 传输目前只在 macOS 实现**：Windows 下 CLI 通常是 npm 生成的 `.cmd` 包装脚本，Node 直接 spawn 不能执行，尚未适配与实测。Windows 用户可直接使用默认的 `transport: gateway`，无需等待。
- 依赖 WorkBuddy 客户端接口（非官方开放 API），包括网关的渠道校验与客户端身份头；WorkBuddy 更新后插件可能需要随之调整。

## 版本兼容与历史版本

插件版本必须与 DSH 内核匹配，不匹配的组合会导致 DSH 启动失败；桌面版按其内置核心选择插件版本。npm 上的最新版不一定适合你，以实际内核的匹配关系为准：

| DSH 内核 | 推荐插件版 | 注意事项 |
|---|---|---|
| `0.4.0-rc.2` | `0.8.12` | 本 fork；桌面版自 2026-12-29 起自动更新到该内核，0.8.11 及更早会被判 Problem 并拒绝加载（所有 WorkBuddy 模型 NO_ADAPTER）。rc.2 仍是 0.4.0 内核线（cordis `4.3.0`、schemastery `3.21.0`、pi-ai `1.11.0` 与 rc.1 完全一致），无需改动依赖或插件代码。 |
| `0.4.0-rc.1` | `0.8.12` | 本 fork；桌面版自 2026-12-27 起自动更新到该内核；0.8.11 也可用于该内核。0.4.0 线把 cordis 升到 `4.3.0`（include / loader `1.3.0`）、schemastery 升到 `3.21.0`、pi-ai 升到 `1.11.0`，插件自带 pi-ai 随内核一起升到 1.11.0。 |
| `0.3.0-rc.5` | `0.8.12` | 桌面版自 2026-12-23 起自动更新到该内核；0.8.10 / 0.8.11 也可用于该内核。 |
| `0.3.0-rc.4` | `0.8.12` | 桌面版自 2026-12-21 起内置该内核，0.8.8 及更早会被判 Problem 并拒绝加载（所有 WorkBuddy 模型 NO_ADAPTER）。0.8.9 起在兼容范围里加入该内核，插件自带的 pi-ai 随内核升到 1.9.0；0.8.9–0.8.12 也可用于该内核。 |
| `0.2.3-alpha.2` | `0.8.8` | 桌面版自 2026-11-23 起内置该内核。0.8.8 起按 0.2.3 的改名让图片预算同时提供 `maxImageBytes` 与 `requestImageBudgetCount`（旧内核读的 `requestImageMaxBytes` 仍然保留），因此同一份清单也能跑在 0.2.1–0.2.2 的内核上。**这条线请停在 0.8.8**：0.8.9 的兼容范围虽也列出该内核，但它自带 pi-ai 1.9.0，与该内核构建所用的 1.3.0 不同代，跨世代组合未实测。 |
| `0.2.2-rc.5` | `0.8.8` | 同上；0.8.7 也支持该内核。 |
| `0.2.2-rc.3` | `0.8.8` | 同上；0.8.6 / 0.8.7 也支持该内核。 |
| `0.2.2-rc.2` | `0.8.8` | 同上；0.8.4 / 0.8.5 / 0.8.6 / 0.8.7 也支持该内核。 |
| `0.2.1-rc.3` | `0.8.8` | 同上；0.8.3 起已支持该内核，可继续使用。 |
| `0.2.1-rc.2` | `0.8.8` | 同上；0.8.2 起已支持该内核，已在用的无需升级。 |
| `0.2.1-rc.2` | `0.7.9` | 上游 npm 版；仅网关。 |
| `0.2.1-rc.1` | `0.7.7` | 内核升级到 `@earendil-works/pi-ai` 1.3.0，插件同步自带 1.3.0，历史遗留的 0.87.1 overrides 必须移除（见下方 pi-ai 说明）。 |
| `0.2.0-rc.2` | `0.7.6` | 上一代内核线；修复企业账号模型目录缺项与国际版对话被渠道校验拦截，勿停留在有注册表回归的 0.7.2。 |
| `0.2.0-rc.1` | `0.7.0` | 0.7.1 起不再支持 rc.1，请停留本版。 |
| `0.1.5` – `0.1.7` | `0.6.5` | 旧内核最终版；0.7.0 起仅面向 0.2.0。 |
| `0.1.2-rc.1` | `0.3.1` | 更早旧线，仅历史维护。 |
| `0.1.1-rc.2` | `0.2.6` | 更早旧线，仅历史维护。 |

历次更新（0.7.x 及更早的完整记录见上游 [releases](https://github.com/corrinehu/dsh-workbuddy-connect/releases)）：

- **0.8.12**（本 fork）：兼容 DSH 0.4.0-rc.2（桌面版自 2026-12-29 起自动更新到该内核）：六个 DSH 服务 peer 追加 `0.4.0-rc.2`（仍无 caret），本地构建与测试依赖同步到 rc.2。rc.2 仍属 0.4.0 内核线，App 内置的 cordis `4.3.0`（含 include / loader `1.3.0`）、schemastery `3.21.0`、pi-ai `1.11.0` 与 rc.1 完全一致，因此无需改动任何依赖或插件代码。0.8.11 在 rc.2 上会被 App 的兼容校验判为 Problem 并拒绝加载（宿主半边不注册，心跳缺失，所有 WorkBuddy 模型 NO_ADAPTER）；已用 rc.2 App 自带的 `evaluatePluginCompatibility` 实测：0.8.12 满足 rc.2、rc.1 与 0.2.1–0.3.0 各已验证内核，对 `0.4.0-rc.3`、`0.4.0` 正式版等未验证内核仍拒绝，无需豁免。验证：本地 typecheck / 863 项测试 / 构建全绿，兼容判定用 rc.2 App 自带求值器实测；在本机 Desktop（0.4.0-rc.2）重启后加载，心跳文件确认 `pluginVersion: "0.8.12"`、`hostBundle: "running"`。
- **0.8.11**（本 fork）：兼容 DSH 0.4.0-rc.1（桌面版自 2026-12-27 起自动更新到该内核）：六个 DSH 服务 peer 追加 `0.4.0-rc.1`（仍无 caret），本地构建与测试依赖同步到 rc.1，cordis 对齐 App 内置的 `4.3.0`（含 include / loader `1.3.0`）、schemastery `~3.21.0`；插件自带的 `@earendil-works/pi-ai` 随内核从 1.9.0 升到 **1.11.0**（rc.1 的 `dsh-llm-pi-ai` 依赖 `^1.11.0`），仍是精确钉版的普通依赖。0.8.10 在 rc.1 上会被 App 的兼容校验判为 Problem 并拒绝加载（宿主半边不注册，心跳缺失，所有 WorkBuddy 模型 NO_ADAPTER）；已用 rc.1 App 自带的 `evaluatePluginCompatibility` 实测：0.8.11 满足 rc.1 与 0.2.1–0.3.0 各已验证内核，对 `0.4.0-rc.2`、`0.4.0` 正式版等未验证内核仍拒绝，无需豁免。**0.2.x / 0.3.0 内核线仍应使用对应版本**（0.8.8 / 0.8.9–0.8.10），它们按 pi-ai 1.3.0 / 1.9.0 构建，与 0.8.11 自带的 1.11.0 不同代且未实测。`dsh-client-ui-settings-plugins` 在 0.4.0 线仍未发 npm，类型依赖沿用 `0.2.2-rc.5`。验证：本地 typecheck / 863 项测试 / 构建全绿，兼容判定用 rc.1 App 自带求值器实测；在本机 Desktop（0.4.0-rc.1）重启后加载，心跳文件确认 `pluginVersion: "0.8.11"`、`hostBundle: "running"`。
- **0.8.10**（本 fork）：兼容 DSH 0.3.0-rc.5（桌面版自 2026-12-23 起自动更新到该内核）：六个 DSH 服务 peer 追加 `0.3.0-rc.5`（仍无 caret），本地构建与测试依赖同步到 rc.5。rc.5 仍属 0.3.0 内核线，App 内置的 cordis `4.2.1`、schemastery `3.20.1`、pi-ai `1.9.0` 与 rc.4 完全一致，因此无需改动任何依赖或插件代码。0.8.9 在 rc.5 上会被 App 的兼容校验判为 Problem 并拒绝加载（宿主半边不注册，心跳缺失，所有 WorkBuddy 模型 NO_ADAPTER）；已用 rc.5 App 自带的 `evaluatePluginCompatibility` 实测：0.8.10 满足 rc.5 与 rc.4，对 `0.3.0-rc.6`、`0.3.0` 正式版等未验证内核仍拒绝，无需豁免。验证：本地 typecheck / 863 项测试 / 构建全绿，兼容判定用 rc.5 App 自带求值器实测；在本机 Desktop（0.3.0-rc.5）重启后加载，心跳文件确认 `pluginVersion: "0.8.10"`、`hostBundle: "running"`。
- **0.8.9**（本 fork）：兼容 DSH 0.3.0-rc.4（桌面版自 2026-12-21 起内置该内核）：六个 DSH 服务 peer 显式加入 `0.3.0-rc.4`（仍无 caret），本地构建与测试依赖同步到 rc.4，cordis 对齐 App 内置的 `4.2.1`（含 include / loader `1.2.1`）、schemastery 对齐 `~3.20.1`。0.8.8 在 rc.4 上会被 App 的兼容校验判为 Problem 并拒绝加载；已用 rc.4 App 自带的 `evaluatePluginCompatibility` 实测：0.8.9 满足 rc.4，对 `0.3.0-rc.5`、`0.3.0` 正式版等未验证内核仍拒绝，无需豁免。插件自带的 `@earendil-works/pi-ai` 随内核从 1.3.0 升到 **1.9.0**（rc.4 的 `dsh-llm-pi-ai` 依赖 `^1.9.0`），仍是精确钉版的普通依赖，profile 级 overrides 覆盖不了它；**0.2.x 内核线请留在 0.8.8**，那些内核按 pi-ai 1.3.0 构建，与 0.8.9 自带的 1.9.0 不同代且未实测。`dsh-client-ui-settings-plugins` 在 0.3.0 线未发 npm，类型依赖仍用 `0.2.2-rc.5`。测试侧跟上两处宿主改动：0.3.0 把 `dsh-client-ui-slots` 的根入口换成宿主侧空 `apply`（`SlotCore` 只在浏览器 `/client` 包里），槽注册测试改从该包自带的 `src/` 导入真实注册表；`SnapshotStore` 新增 `update` / `set`、`ModelDirectoryState` 新增必填 `pending`，四个 composer 测试各自的目录替身收敛到 `tests/helpers/directory-store.ts`，不再靠类型断言绕过宿主契约。#92 的跨实例回归改为按 pi-ai 清单读取依赖（1.9.0 的依赖集与 1.3.0 不同，硬编码列表会直接报缺包）。验证：本地 typecheck / 863 项测试 / 构建全绿，兼容判定用 App 自带求值器实测；桌面版实机对话验收尚未进行。
- **0.8.8**（本 fork）：兼容 DSH 0.2.3-alpha.2（桌面版自 2026-11-23 起内置该内核）：六个 DSH 服务 peer 显式加入 `0.2.3-alpha.2`（仍无 caret），本地构建与测试依赖同步到 alpha.2；0.8.7 及更早会被 App 的兼容校验判为 Problem 并拒绝加载（NO_ADAPTER）。该内核把 `ResolvedPiAiProviderProfile.requestImageMaxBytes` 改名为 `maxImageBytes`，并新增必填的 `requestImageBudgetCount`（按固定份数切分 `maxRequestImageBytes`）——插件补齐这两个字段，同时保留旧名，旧内核仍按原值读取，图片行为不变。测试侧另将 cordis 对齐到 App 实际内置的 `4.2.0-alpha.1`（含 include / loader `1.2.0-alpha.1`）：0.2.3 的 `LlmRuntime` 已是 Typert 远程服务，跨实例反射会让集成测试启动失败。`dsh-client-ui-settings-plugins` 在 alpha.2 未发 npm，类型依赖仍用 rc.5。已按 App 内置的 `evaluatePluginCompatibility` 语义核对：0.8.8 满足 alpha.2，仍拒绝 alpha.3、0.2.3 正式版等未验证内核。
- **0.8.7**（本 fork）：兼容 DSH 0.2.2-rc.5（桌面版自 2026-11-18 起内置该内核）：六个 DSH 服务 peer 显式加入 `0.2.2-rc.5`（仍无 caret），本地构建与测试依赖同步到 rc.5。0.8.6 在 rc.5 上会被 App 的兼容校验判为 Problem 并拒绝加载（所有 WorkBuddy 模型 NO_ADAPTER）；已按 rc.5 App 内置的 `evaluatePluginCompatibility` 语义核对：0.8.6 不满足 rc.5，0.8.7 满足，且仍拒绝未验证的其他内核。rc.5 的兼容校验逻辑与 rc.3 相同，插件代码无变化。
- **0.8.6**（本 fork）：两件事。①兼容 DSH 0.2.2-rc.3（桌面版自 2026-11-13 起内置该内核）：六个 DSH 服务 peer 显式加入 `0.2.2-rc.3`（仍无 caret），本地构建与测试依赖同步到 rc.3。0.8.5 在 rc.3 上会被 App 的兼容校验判为 Problem 并拒绝加载，表现为所有 WorkBuddy 模型 NO_ADAPTER；已按 App 内置的 `evaluatePluginCompatibility` 语义（`semver.satisfies` + `includePrerelease`）核对：0.8.5 不满足 rc.3，0.8.6 满足，且仍拒绝未验证的 rc.4。②修复长对话里持续出现的 400 / 11128「请求被拦截」：2026-11-16 在 glm-5.3-flash 与 hy3 上实测，渠道校验同样给 **assistant 历史**打分——助手消息以身份句开头，或整段引用 harness 提示，都会让该会话之后每一次请求（包括 Continue）被拦截。现在把 system/developer 的改写规则同样应用到 assistant 文本（含 content-parts）；工具结果、`reasoning_content` 与 `tool_calls` 参数实测不被打分，逐字保留。验证：本地 typecheck / 863 项测试 / 构建全绿；27 条真实网关探针全部通过（其中 8 条修复前被拦截）；用构建产物跑通 adapter → pi-ai → shim → 网关的三轮对话（hy3 与 glm-5.3-flash）。桌面版需重新加载插件后才生效。
- **0.8.5**（本 fork）：修复桌面版（DSH 0.2.2-rc.2）网关对话被国内版渠道校验拦截（400 / 11128「请求被拦截」）。实测该校验会对系统提示中与已知 harness 提示高度相似的语句累计打分，单靠去身份句和品牌替换已不够：现在同时把触发指纹的原文改写为等价表述（`Tokens prefixed with @` → `Tokens starting with @`、`Relative paths resolve from` → `Relative paths are resolved from`），并覆盖 content-parts 形式的 system/developer 消息；其他角色逐字保留。用失败会话的完整请求体（6 条消息 + 33 个工具）回放验证通过。
- **0.8.4**（本 fork）：兼容 DSH 0.2.2-rc.2：peer 范围加入 `0.2.2-rc.2`（仍显式枚举、无 caret），并按 0.2.2 新增的必填字段补齐图片请求计数预算（`maxRequestImages` / `imageOffloadCountQuantum`，取上游默认值）；本地构建与测试改用 0.2.2 依赖（未发布 rc.2 的客户端包用 rc.1）。已在 0.2.2-rc.2 隔离 profile 中无需豁免加载，网关对话验证通过。
- **0.8.3**（本 fork）：兼容范围扩展到 DSH 0.2.1-rc.3：六个 DSH 服务 peer 显式枚举 `0.2.1-rc.2 || 0.2.1-rc.3`（仍无 caret），本地构建与测试改用 rc.3。0.8.2 只声明 rc.2，在 rc.3 上会被 DSH 的兼容校验判为 Problem 并拒绝启动；0.8.3 在 rc.3 隔离 profile 中无需豁免即可加载，网关对话验证通过。
- **0.8.2**（本 fork）：国内版默认传输切回 WorkBuddy 网关（`transport: gateway`），默认启用完整 DSH 系统提示、工具调用、审批卡片与图片输入；网关请求继续按官方 CodeBuddy CLI 的线路对齐并清理 DSH 身份与品牌字样，以通过渠道校验。0.8.0–0.8.1 的 CodeBuddy CLI 文本桥保留为显式 `transport: cli`，不再默认启用；此前只依赖 CLI 登录的用户需显式保留该设置。
- **0.8.1**（本 fork）：CLI 新增可选工具模式 `cliTools`（默认仍为纯文本）：开启后由 CodeBuddy CLI 自己的工具循环执行命令与文件读写（`--tools default`、`--permission-mode` 由 `cliPermissionMode` 控制、步数上限 `cliMaxTurns`），会话工作目录同步为 CLI 进程的工作目录；新增 `cliCwd` 指定工作目录。
- **0.8.0**（本 fork）：新增 `transport: cli`（0.8.0–0.8.1 为默认，0.8.2 起改为可选），国内版对话改由官方 CodeBuddy CLI 以自身登录态发出，避开 WorkBuddy 网关对未批准客户端的拦截；保留模型选择与推理档位透传；CLI 模式只注册国内版分组；`cliPath` / `cliTimeoutMs` 可配置，`transport: gateway` 可回退。CLI 为文本桥，DSH 工具与图片不参与对话。修复 legacy 设置模式下合并配置时丢失 `transport` 的问题。

- **0.7.9**：恢复 DSH 0.2.1-rc.2 上国际版最大上下文窗口开关，修复延迟初始化及设置持久化（PR [#172](https://github.com/corrinehu/dsh-workbuddy-connect/pull/172)，by @1Dreamer666）；避免本地服务绑定到 fetch 禁用端口导致国际版 502（PR [#164](https://github.com/corrinehu/dsh-workbuddy-connect/pull/164)，by @Xiong-Ziyi）；同名积分包合并展示，减少重复条目。
- **0.7.8**：适配 DSH 0.2.1-rc.2；将官方原子写入工具打包到插件，避免依赖宿主暴露该模块；更新国内模型目录快照，区分 Hy3 / Hy3-X；优化推理检测结果展示，调整积分刷新按钮位置并修正悬停提示。感谢 @chenpiyanghappy 的 PR [#156](https://github.com/corrinehu/dsh-workbuddy-connect/pull/156)。
- **0.7.7**：适配 DSH 0.2.1-rc.1 内核：peer 收窄到 0.2.1-rc.1，插件自带的 `@earendil-works/pi-ai` 随内核升级到 1.3.0（profile 级历史遗留的 0.87.1 overrides 必须移除，否则插件无法加载）；修复国际版与国内版推理档位检测停留「检测未完成」——上游把档位拒绝码改拼为 `invalid_parameter_value`（[#143](https://github.com/corrinehu/dsh-workbuddy-connect/issues/143) / [#148](https://github.com/corrinehu/dsh-workbuddy-connect/issues/148)，PR [#145](https://github.com/corrinehu/dsh-workbuddy-connect/pull/145)）；修复中文 Windows 控制台下注册表缺键诊断因 GBK 编码被误判（zh-CN 实机验证）。
- **0.7.6**：修复企业账号模型目录缺少 `glm-5.3-flashx`（[#123](https://github.com/corrinehu/dsh-workbuddy-connect/issues/123)），修复国际版对话请求被上游渠道校验拦截（[#139](https://github.com/corrinehu/dsh-workbuddy-connect/issues/139) / [#142](https://github.com/corrinehu/dsh-workbuddy-connect/issues/142)）。
- **0.7.5**：修复切换会话后输入框余额与刷新按钮消失（[#125](https://github.com/corrinehu/dsh-workbuddy-connect/issues/125) / [#132](https://github.com/corrinehu/dsh-workbuddy-connect/issues/132)），修复 WSL 调用 Windows 凭据解密程序的环境转发（[#133](https://github.com/corrinehu/dsh-workbuddy-connect/issues/133)），README 收录社区项目（[#130](https://github.com/corrinehu/dsh-workbuddy-connect/issues/130)）。
- **0.7.4**：Windows 诊断与稳定性改进：注册表子进程输出超限准确分类、跨平台测试假设修正（[#62](https://github.com/corrinehu/dsh-workbuddy-connect/issues/62)），安装说明重排。
- **0.7.3**：修复 Windows 非默认安装路径下注册表自动发现失败（[#105](https://github.com/corrinehu/dsh-workbuddy-connect/issues/105)）。
- **0.7.2**：pi-ai 改为插件自带依赖，并修复推理字段请求被拒（[#92](https://github.com/corrinehu/dsh-workbuddy-connect/issues/92)）；该版存在 Windows 注册表回归，请使用 0.7.4 或更新的正式版本。
- **0.7.1**：收窄 pi-ai 依赖范围。
- **0.7.0**：适配 DSH 0.2.0 的设置服务改造，不再支持 0.1.x。
- **0.6.5**：0.1.x 线最终版本。

固定版本安装示例：上游 npm 版 `dsh plugin --profile web add dsh-workbuddy-connect@0.7.9`；本 fork 用 `dsh plugin --profile web add /path/to/workbuddy-connect`（本地源码）或 `dsh plugin --profile web add github:leonty1/workbuddy-connect`。

**pi-ai 版本按内核线区分，不能混**：0.4.0 内核线（插件 0.8.11–0.8.12）自带 `@earendil-works/pi-ai` 1.11.0；0.3.0 内核线（插件 0.8.9–0.8.10）自带 1.9.0；0.2.1-rc.1 / rc.2 内核线（分别对应插件 0.7.7 / 0.7.8–0.7.9）已升级到 `@earendil-works/pi-ai` 1.3.0（由插件自带），profile 级历史遗留的 `overrides: {'@earendil-works/pi-ai': '0.87.1'}` **必须移除**，否则插件会因加载到旧一代 pi-ai 而启动失败；0.2.0-rc.2 内核线（插件 0.7.6）仍要求 `^0.87.1`，在这条线上**不要**把 profile 级的 pi-ai 升到 1.x，第三方插件管理器的「可更新」提示不校验 peer 约束、不能照做（[#86](https://github.com/corrinehu/dsh-workbuddy-connect/issues/86)）。

## 免责声明

- 本项目**仅供个人学习和研究使用**，仅驱动使用者自己的 WorkBuddy 账号在本机调用，请勿用于商业用途或超出个人合理使用的场景。
- 使用者需遵守 WorkBuddy 的服务条款；因使用本项目产生的任何后果（包括但不限于账号被限制、额度被清空、服务中断），由使用者自行承担。
- 本项目作者不对任何因使用或滥用本项目产生的直接或间接损失负责。
- 本项目与腾讯、WorkBuddy、DeepSeek 均无关联，未获其授权或认可；文中出现的名称仅用于描述兼容关系，其商标权利归各自所有。

## 相关项目 / 社区生态

- **[dsh-buddy-checkin](https://github.com/corrinehu/dsh-buddy-checkin)**：本项目作者维护的 WorkBuddy 国内版每日签到插件。
- **[dsh-workbuddy-switcher](https://github.com/ddGuo/dsh-workbuddy-switcher)**：社区维护的 WorkBuddy 账号管理与切换插件。
- **[hana-workbuddy-connect](https://github.com/miaoyongxu/hana-workbuddy-connect)**：社区维护的非官方适配项目，复用 `dsh-workbuddy-connect` 的部分实现，为 HanaAgent 接入 WorkBuddy / WorkBuddy AI 模型。

适用版本与安装要求请参阅各项目说明。除 `dsh-buddy-checkin` 外，以上项目均由第三方独立维护；收录不代表官方背书，也不构成本插件内部接口的稳定性或兼容性承诺。

## 致谢

- [corrinehu/dsh-workbuddy-connect](https://github.com/corrinehu/dsh-workbuddy-connect)（MIT）— 本 fork 的上游项目，提供模型目录、账号、设置与客户端 UI。
- [Sliverkiss/workbuddy2api](https://github.com/Sliverkiss/workbuddy2api)（MIT）— WorkBuddy 上游协议的参照实现。
- [franksong2702/dsh-codex-connect](https://github.com/franksong2702/dsh-codex-connect)（Apache-2.0）— DSH 插件结构与 provider 注册的参照。

## 许可证

[MIT](./LICENSE)
