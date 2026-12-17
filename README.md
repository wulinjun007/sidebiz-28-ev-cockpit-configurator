# 方向 28｜新能源选车 · 智能座舱横评：对比与选配计算器

在线页面：https://wulinjun007.github.io/sidebiz-28-ev-cockpit-configurator/

- 4 款样板车（小米 SU7 新一代、理想 L6 新一代、Volvo EX30 国际站、Polestar 2 global 站），15 项参数。
- 每一格都带官方原文、出处链接和采集日期（2026-12-17，上海时间）；官网没写的留空，标「待核验」。
- 价格以官方为准，不构成购车建议。车型名称只作指称，商标归各自所有者。

## 文件

| 路径 | 内容 |
|---|---|
| index.html / app.js / styles.css | 页面与交互工具 |
| lib/compare-core.js | 评分、落地价、导出的纯函数（浏览器和 Node 共用） |
| data/cars.json / cars.schema.json | 车型数据与校验规则 |
| sources/snapshots/ | 采集当天的官方页文字快照 |
| trials/ | t1–t4 自动检查脚本和结果 |
| diagrams/ | 15 张仓库评分卡 + 三分支图 |
| report.md | 完整报告 |
| iterations/ROUND_LOG.md | 5 轮去 AI 味记录 |

## 本地运行检查

```
cd trials && npm i
node t1_core.mjs && node t2_quotes.mjs && node t3a_ajv.mjs && node t3b_papaparse.mjs && node t3c_chartjs.mjs && node t4_page.mjs
```

代码 MIT。AI 生成图片（hero / cockpit / swatch）已在页面标注「AI 生成」。
