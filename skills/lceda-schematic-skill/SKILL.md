---
name: lceda-schematic-skill
description: 嘉立创EDA专业版原理图设计、布局布线、排版美化和只读审图。适用于 EasyEDA Pro / LCEDA 的功能分区、跨页信号、位号与文字避让、原理图可读性和修改前后逐脚网表核对；不用于单独的 PCB 走线。
---

# 原理图设计与审查

先读[公共设计原则](../../rules/AGENTS.md)，已加载则不重复。所有相对路径以本文件为基准。执行层使用同插件 [eprj3](../easyeda-eprj3/SKILL.md) 与[官方 CLI](../easyeda-client-cli/SKILL.md)，不依赖其他桥接服务。

## 先确定交付范围

- 只读审图：先看现有图，再核网表与资料。只有图片时只给视觉发现和待证实电气风险，不臆测网络连通。不要保存、修复或同步。
- 排版美化：冻结原电路，先导出逐脚网表和原图。在副本上改图，保留器件属性、位置锁、页间接口和不涉及的模块。发现疑似电气错误单列，不顺手修。
- 新建或授权电气修改：按[逐模块电气审查](references/schematic-review.md)核对准确型号、供电域、启动状态、极性、参数和封装；必要时用[记录模板](templates/schematic-module-review.md)列出位号、引脚、网络、依据及 PCB 要求。先列允许变化，再动图。

## 画图和看图

1. 按[排版与走线细则](references/composition.md)规划页、模块、输入输出与局部连线。AI 作取舍，禁止按器件列表机械铺满网格或把全部引脚变成标签。
2. `.eprj3` 先读 `../easyeda-eprj3/docs/ai-layout.md`。用 `build.js --geometry` 读真实符号范围和 `sheetAt`，已有图回读引脚、导线、属性、端口和页。旋转后重新取数。没有实际几何不能猜连接点。
3. 明确 `sch.place/wires/flags/ports` 和页号；仅交付原理图时使用 `pcb:false` 或 `--schematic-only`。新建到空目录；已有图使用增量编辑，禁止强制重建原件。
4. 检查真实导出图：整页按功能追踪一条完整路径，再逐块放大看引脚、节点、跨页端口、文字。调整后重新截取，不能用旧图验收。

## 验收

命令示例以技能根目录为工作目录，`$p` 为获准工作副本目录，`$out` 为工程外的独立结果目录，`$s = '../easyeda-eprj3/scripts'`。客户端操作先 doctor；只读任务不能在原件上试写。修改前后分别导出，不覆盖基线。

```powershell
node "$s/eda.js" netlist --dir "$p" --out "$out/before.json"
# 修改并保存、重载后，以同一工程和装配版本重新导出
node "$s/eda.js" netlist --dir "$p" --out "$out/after.json"
node ./scripts/compare-netlists.mjs "$out/before.json" "$out/after.json"
node "$s/lint-layout.js" --dir "$p" --json
node "$s/erc.js" --dir "$p" --no-pcb --json
node "$s/eda.js" sch-drc --dir "$p"
node "$s/eda.js" screenshot --dir "$p" --doc sch --out "$out/after"
```

仅有原理图时用 `--no-pcb`。已有 PCB 时另核对应关系；有设计文件时给 ERC 加 `--design`。新建无基线时比对设计意图与客户端网表，不编造前图。比对退出 0 仅代表导出的元件字段与逐脚网络一致，1 为差异，2 为输入无效。简化网表不证明 NC 标记、隐藏属性、装配变体或物理走线，另行回读。美化出现差异必须停下；电气修改逐项核对允许变化。

报告按“页码 / 模块 / 位号或网络 / 证据 / 建议”定位。P0 电气错误，P1 易误读或证据不足，P2 排版建议；区分实测、推断与未覆盖。不要为了提高分数隐藏文字或关闭检查。

## 来源与边界

模块边框和引脚扇出的坐标经验取自已公开的 `easyeda/easyeda-enhanced-schematic-skill`，但保留“近端直连优先”，不采用全引脚标签化。电气审查清单改编自 `LuweiLiao/jlceda-skill` 的 MIT `jlceda-pcb` 技能；来源和适用限制见 [设计资料核对记录](references/design-sources.md)。原技能要求的外部 bridge 不作为本插件依赖。
