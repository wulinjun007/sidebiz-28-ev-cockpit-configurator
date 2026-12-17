# 方向 28｜新能源选车 · 智能座舱横评与选配计算器

在线页面：https://wulinjun007.github.io/sidebiz-28-ev-cockpit-configurator/

- 4 款样板车（小米 SU7 新一代、理想 L6 新一代、Volvo EX30 国际站、Polestar 2 global 站），15 项座舱参数。
- 每一格都带官方原文、出处链接和采集日期（2026-12-17，上海时间）；官网没写的留空，标「待核验」。
- 价格以官方为准，不构成购车建议。车型名称只作指称，商标归各自所有者。
- 页面中使用的示意图（`assets/cockpit.jpg`、`assets/desk.jpg`）由 AI 生成，页面中已标注「AI 生成示意图」。

## 页面

| 路径 | 内容 |
|---|---|
| `index.html` | 首页：Apple Slides / bento 风格产品页 + 横评工作台 + 数据图谱 + 落地价计算器 + 全球与 GitHub 参考 + 方法计划 |
| `styles.css` | 首页视觉系统（深色石墨底、bento 磁贴、8pt 节奏、响应式与 reduced-motion） |
| `app.js` | 选车、对比表、分类筛选、权重评分、雷达图、官方原文弹层、落地价、导出与本地存储 |
| `report.html` / `report.css` | 完整 11 节方法与验证报告（由 `report.md` 生成，支持 `#repos` 等锚点） |
| `report.md` | 报告 Markdown 原文 |
| `lib/compare-core.js` | 评分、落地价、导出的纯函数，浏览器和 Node 共用 |
| `data/cars.json` / `data/cars.schema.json` / `data/cars.js` | 车型数据与校验规则 |
| `sources/snapshots/` | 采集当天的官方页文字快照 |
| `trials/` | t1–t4 自动检查脚本和结果 |
| `diagrams/` | 15 张仓库评分卡 + 三分支图 |
| `iterations/ROUND_LOG.md` | 前 5 轮去 AI 味记录 |
| `_gen_site.py` / `_content.py` / `_tool.html` | 旧版页面生成脚本，保留作历史资料，不再用于当前页面；重新运行会覆盖旧版首页，请勿直接执行 |

## 设计系统

- 参考 https://appleslides.com 的深色 bento 幻灯片语言：石墨黑底、细描边玻璃卡片、大号数字、紧凑小标签、留白与圆角层级。
- 交互与组件工程参考 GitHub 高星设计系统与工具：Radix Primitives（可访问性）、shadcn/ui（克制的组件分层）、Motion（弹簧曲线与时长分层）、Lucide（统一线性图标）、Playwright（真实浏览器回归）、axe-core（自动化可访问性审计）。
- 动效只做信息辅助：首屏磁贴 stagger 入场 0.85s、滚动 reveal 0.85s、排序条 0.55s、落地价数字 0.43s 缓动、导航滚动高亮；全部在 `prefers-reduced-motion: reduce` 下关闭。
- 数据可视化优先：四车座舱屏幕布局示意（非等比例）、续航口径分组条形图、核验覆盖环 + 15 格分段条、加权排名条、缺值断开的雷达图。

## 本地运行

```bash
cd ev-cockpit
python3 -m http.server 8788
# 打开 http://127.0.0.1:8788/
```

## 自动检查

```bash
cd trials && npm i
node t1_core.mjs && node t2_quotes.mjs && node t3a_ajv.mjs && node t3b_papaparse.mjs && node t3c_chartjs.mjs && node t4_page.mjs
```

`t4_page.mjs` 覆盖桌面交互、导出、本地保存、axe 与 390px 宽度检查；可用 `node t4_page.mjs https://wulinjun007.github.io/sidebiz-28-ev-cockpit-configurator/` 检查线上页面。

代码 MIT。
