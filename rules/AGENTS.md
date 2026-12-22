# 嘉立创EDA官方 (lceda-official) 操作与共存规范

本地增强版。通过 `lceda-pro` 或 `lceda-official-cli` 访问桌面端。工程构建、CLI、原理图和 PCB 四项技能共享以下约束。

## 0. 设计原则（适用于所有入口，优先于示例和参考规则）

- 先区分新建、局部修改、仅排版和只读审查。审查不保存、不回填、不重铺原件；会重建覆铜、触发自动保存或执行写入的操作只在获准的独立工作副本上做。无可用副本则报告未检查项。仅排版不得改变器件、参数、引脚网络、NC、封装、装配状态或同步 PCB。
- AI 决定模块、位置、朝向、拓扑和路径。禁止自动布局；默认不使用自动布线或自行编写搜索/摆放器。只有用户明确授权自动布线且能限定范围时才可对该范围调用，保留手工关键网并核对范围外未变。脚本可取数、计算几何、按明确坐标写入、查错和比对。命令存在不等于获准调用。
- 查实际型号、后缀、封装、数据手册和用户约束。记录关键器件与网络的设计依据、假设、供电和回流。硬约束冲突时暂停澄清；工程建议须结合拓扑、叠层、工艺判断；对齐、线形等美观偏好最后考虑。专项参考的固定数值和评分仅作筛查，不替代手册与项目规则。
- 修改前确认目标工程、页和版本，保留快照、网表、图像与锁定对象。只改授权部分；失败、超时先回读，不盲重试。保存后重载，基于同一版本重新导出网表及真实渲染，检查整页和关键局部；PCB 查正反面及相关铜层。改动后重查；同一问题两轮无改善则停下说明。不能用坐标、缩略图或评分代替看图。
- 分开报告实际完成的电气、网表、图面、DRC 与实测范围，附上依据和未核实项。没有真实图像不能宣称视觉通过。只画原理图不启动 PCB 验收。
- 原理图新建、连线、改图、美化和审查均读 [原理图技能](../skills/lceda-schematic-skill/SKILL.md)；PCB 任务读 [PCB 技能](../skills/lceda-layout-skill/SKILL.md)。已读入口不重复加载。不要借审查扩大修改授权。

以下路径以本文件的上一级目录（Codex 插件根目录）为基准。使用同一插件内的技能和脚本，不调用同名全局技能的脚本。

## 1. 与既有 `easyeda-agent` 插件的共存分工

两个插件可同时启用，按任务性质路由，严禁混用两套底层通道：
- **优先使用本插件（`lceda-official`）的场景**：
  - 用户明确指定使用「嘉立创EDA官方」「官方 CLI / MCP」「`lceda-pro`」「`.eprj3` / `easyeda-eprj3`」或「工程级绘板/审板 `lceda-layout-skill`」；
  - 从零新建单面贴片 / 常规双层中小板（`design.json` 声明式可复现、Git 友好、5 道离线+客户端门禁 + 几何工艺评分）；
  - 4/6 层板工程级 Layout 规划、PDF 手册布局提取、PCB 只读审板（P0/P1/P2）及原生工程几何/Gerber 质检；
  - 无头批处理、客户端覆铜与严格 DRC、制造文件导出（Gerber / BOM / STEP / 网表 / PNG）、运行时查询官方 `doc api` / `doc format`。
  - 在本插件流程下，**不要调用**第三方 `easyeda health` / `easyeda daemon`。
- **继续使用 `easyeda-pro`（`easyeda-agent`）的场景**：
  - 用户指定操作网页版 Web EDA（官方 CLI 仅支持桌面端）；
  - 复杂已有工程改造或需要高阶确定性几何求解器（双面贴装优化 `refine`、关键网锁铜 `route-critical`、泪滴 `teardrop-plan`、缝合/屏蔽过孔阵列 `via-stitch`/`via-fence`、丝印碰撞规划 `silk-plan`、官方 CBB/blocks 模块复用）。

## 2. 插件内四项 Skill 协同分工

- **`lceda-schematic-skill`**：原理图功能分区、走线、图面复核、逐脚网表比对和只读审查。

- **`easyeda-eprj3`**（脚本根目录：`skills/easyeda-eprj3/scripts/`）：
  - 负责从零声明式新建/编译 `.eprj3` 工程，以及执行 5 道本地基础门禁（`validate.js` / `erc.js` / `lint-layout.js` / `drc.js` / `intent.js`）与客户端 `eda.js sch-drc`。
- **`easyeda-client-cli` + `lceda-official-cli` MCP**：
  - 负责官方 `lceda-pro` CLI/MCP 直接驱动、无头会话管理、`doc api` / `doc format` 运行时自省、`invoke --ext-uuid eda` 扩展脚本及批量导出制造文件（Gerber / BOM / STEP / 网表 / PNG）。
- **`lceda-layout-skill`**（工具根目录：`skills/lceda-layout-skill/tools/`）：
  - 负责工程级 PCB Layout 规范（8 大品类按需模块 + 7 条全局布线红线 + Phase 0–4 门禁）、官方芯片 PDF 手册布局提取（`extract_layout.py`，解析 PDF 需可选依赖 `pypdf`）、独立只读审板模式（Review Mode：P0/P1/P2 三级整改清单），以及补齐官方 DRC 盲区的几何美学评分（`epru_reader.py` + `route_score.py`）、DRC 聚类与连续 2 次不降熔断（`drc_triage.py`）、Gerber 交付一致性闸门（`gerber_gate.py`）和无头覆铜+严格 DRC（`cli_bridge.py`）。

### 场景协同路由
- **简单 2 层中小板**：以 `easyeda-eprj3` 编译落地，并叠加 `lceda-layout-skill` 的全局布线红线、Phase 0 防呆与 `route_score.py` / `cli_bridge.py --drc` 复核（小板可按用户节奏合并或精简 Phase 暂停，不必逐步强停）。
- **4/6 层复杂板**：严格按 `lceda-layout-skill` Phase 0–4 执行并按需加载 `references/` 专项规范；遇 `easyeda-eprj3` 顶层摆件/无泪滴限制时，配合官方 CLI 脚本（`eda.js run` / `lceda-pro invoke`）或交由 `easyeda-pro` 插件精修。
- **审板 / 体检 PCB 任务**：只读解析与评分；`cli_bridge.py --drc` 会重铺铜，只对获准的独立副本执行。按 P0/P1/P2 输出带坐标与网络的整改清单。
- **规则覆盖透明披露**：`lceda-rules.yaml` 当前包含 **7 条代码自动机检**（`status: active`：`RT-11`、`RT-11B`、`RT-25`、`RT-26`、`RT-31`、`RT-33`、`L18`）与 **12 条 AI/人工复核项**（`status: todo`），不得将机检通过误报为 19 条全自动检出。

## 3. 宿主版本基线与官方 CLI / MCP 执行铁律

- **宿主版本基线**：桌面版嘉立创EDA专业版 **V4.1.70+**（`easyeda-eprj3` 源码 API 完整工作流要求 **V4.1.94+**，`lceda-layout-skill` 覆铜与 `checkDetailed()` 已在 **V4.1.128+** 实测）；操作前先用 `eda.js doctor`、`python ...\tools\cli_bridge.py --doctor` 或 `lceda-pro doctor` 确认连接与版本。
- **严禁擅自用网页版替代桌面端**，或调用旧版 `run-api-gateway` 通道。
- **MCP 调用顺序**：使用 `lceda-official-cli` MCP 工具时，遵循 `lceda-pro.help` → `lceda-pro.discover` → `lceda-pro.call` 顺序。
- **`invoke` 必须携带 `--ext-uuid eda`**：确保获得读写工程目录和文件系统的完整权限；批量写入每次 20~25 个器件并保留充足超时。
- **路径与写边界**：JS 代码与命令行路径一律使用正斜杠（`C:/...` / `D:/...`）；仅向 `APP_PROJECT_DIR` 或用户确认的工程/导出目录写入。
- **严禁推算引脚坐标**：必须通过 `build.js --geometry`、`eda.js pins` 或 `eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId()` 回读真实引脚/焊盘坐标后再布线或连线。
- **状态收敛与会话清理**：写操作或 `save()` 后等待 5~10 秒再查 DRC/网表/截图；无头打开 PCB 执行覆铜/DRC 前需先激活 PCB 画布（`openDocument(pcbUuid)`）；CLI 打开的窗口会话必须在结束后执行 `session close --session <id> --destroy`。

## 4. `easyeda-eprj3` 门禁与已知限制透明披露

- 完整工程交付前，必须通过 `validate.js`、`erc.js`、`lint-layout.js`、`drc.js`、`intent.js` 五道本地门禁及客户端 `eda.js sch-drc` / 网表核验；涉及 PCB 走线与制造交付时同步贴出 `route_score.py` 与 `cli_bridge.py --drc` 实测字段；不得用 `--allow-drc` 或 `placed-only` 掩盖未布通飞线或错误。
- 向用户交付工程时，若触发以下官方 `easyeda-eprj3` 已知限制必须如实说明：
  - `pcb.place` 仅摆放在顶层（底层贴装需在客户端内翻转，且本地 DRC 未做底面焊盘镜像换算）；
  - `pcb.tracks` 仅支持正交/折线，不支持圆弧走线与泪滴；
  - 通过 `eda.js route` 或 `eda.js run` 在客户端内直接写入的铜皮/走线不会回写到 `design.json`，若带 `--force` 重建工程会丢失，交付前须以客户端 DRC 复核为准。
