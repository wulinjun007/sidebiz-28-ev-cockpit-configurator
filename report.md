# 方向 28｜新能源选车 · 智能座舱横评：对比与选配计算器 — 完整报告

在线页面：https://wulinjun007.github.io/sidebiz-28-ev-cockpit-configurator/
仓库：https://github.com/wulinjun007/sidebiz-28-ev-cockpit-configurator

> 参数只摘自官方公开页面，每格带出处和采集日期；拿不到的写「待核验」。价格以官方为准，定价和阈值为建议值，判断标推断。时间均为上海时间。

## 01 需求重写

### 分工

| 方向 | 管什么 | 28 怎么配合 |
|---|---|---|
| 05 汽车 HMI 知识库 | 座舱 HMI 知识结构和分心约束 | 28 的对比维度（屏幕、物理按键、语音）沿用 05 的术语；不重复讲知识，只放可核验参数 |
| 16 座舱拆解周刊 | 每周一款车：公开资料里的交互流程和问题 | 16 讲「怎么用」，28 讲「有什么、多少钱」；同一来源（Volvo EX30、Polestar 2 官方页）两边互链，参数以 28 的数据文件为准 |
| 18 多模态语音用例集 | 语音与屏幕交互的异常用例 | 28 只记录「官方写了哪种语音助手」，不评价好不好用；好不好用交给 18 的用例和你的实车体验 |
| 20 JD 摘录板 | 招聘 JD 拆解 | 无直接关系；28 的数据文件可作为面试里「我会做竞品参数横评」的作品样例 |

### 专家 4 问

1. **谁在什么时刻会掏钱？** 到店试驾前一周、拿到两三家报价准备谈价时。这时消费者手上有 3–5 款车，最想要的是一张口径一致的表和一个能算落地价的计算器（推断）。
2. **数据错了谁负责？** 卖的是「整理和计算」，不是数据担保。每一格都带官方出处和采集日期，没写明的留空标「待核验」；页面和商品描述都写明价格以官方为准、不构成购车建议。
3. **参数一更新，产品就过期，怎么办？** 把更新做成产品本身：数据文件带版本号，每个官方页存快照；付费档位写清「多长时间、更新哪几款」。后续可以用 changedetection.io 这类工具盯官方页变化（源码或文档可见，未部署）。
4. **和懂车帝、汽车之家的免费参数库比，凭什么收费？** 免费库数据多，但不逐格给出处，也不按你自己的权重打分。28 的差异是：少量车型、每格可追溯、权重可调、算落地价、能导出给家人看（推断，需要 7 天验证）。

### 重写后的需求

> 为准备在 1–3 个月内买新能源车的普通消费者，做一个「只用官方公开参数、每格带出处」的智能座舱横评表 + 选配落地价计算器：先做 3–5 款样板车，验证是否有人愿意为「口径一致的对比 + 算清落地价」付 19.9–69 元（建议值）。不做购车推荐，不做价格担保，不抓取禁止爬取的网站。

### ① 买家和付费触发点

| 买家 | 最困惑的点 | 付费触发时刻（推断） | 对应产品 |
|---|---|---|---|
| 首次购车家庭 | 预算定了，但看不懂芯片、激光雷达、屏幕这些词；最怕落地价和报价对不上 | 拿到第一份报价单时 | 对比表 + 落地价计算器 |
| 新能源换购者 | 开过油车，关心续航口径（CLTC 和 WLTP 不能直接比）、增程和纯电的区别 | 旧车评估完、准备下订前 | 对比表 + 续航口径说明 |
| 座舱科技爱好者 | 在意座舱芯片、语音、车机系统、物理按键；愿意自己调权重 | 新车发布、配置表公开当周 | 可调权重横评 + 更新版 |

### ② MVP

| 模块 | 内容 |
|---|---|
| 对比维度 | 起售价、中控/主屏、仪表屏、后排屏、座舱芯片、车机系统、语音助手、激光雷达、辅助驾驶芯片/算力、扬声器、续航（标口径）、0–100、空调物理按键、CarPlay、OTA，共 15 项 |
| 可视化 | 并排参数表（可只看差异）、权重滑杆、加权排名 + 数据覆盖率、雷达图（缺值断开，不当 0 分） |
| 选配与落地价 | 车价 + 选装 − 优惠 → 购置税（计税价 ÷1.13，推断；新能源减半、封顶 1.5 万，依据 2023 年第 10 号公告）→ 加保险、上牌、其他（用户填） |
| 数据标注 | 每格：值、官方原文、出处链接、采集日期；拿不到写「待核验」；JSON Schema 校验（ajv）挡住无出处的值 |
| 更新机制 | 数据文件带版本号；官方页存快照；更新时先跑原文比对脚本 t2，再发布 |
| 交付 | 静态网页（离线可开）+ CSV / Markdown / JSON 导出 |

不做：

- 不做「推荐买哪台」的结论
- 不做经销商报价、优惠、金融贴息的承诺（只留输入框）
- 不抓取 robots 或条款禁止的网站，不打开小红书
- 不收厂商推广费，不做带货链接
- 不用品牌 logo 和官方图片，只写车型名做指称
- 不收集用户手机号和购车信息，数据只存在浏览器本地


### ③ 定价（建议值）

| 档位 | 价格 | 交付 | 对照 |
|---|---|---|---|
| A 对比表 | 19.9 元（建议值） | 3–5 款车的 PDF/图片对比表 + 出处清单 | 低于 39.9 元装修样本，适合冲动购买（推断） |
| B 对比表 + 计算器 | 39.9 元（建议值） | A + 可调权重网页 + 落地价计算器 + 导出 | 与「昕昕子的家」39.9 元预算表同价位，对照的是邻近品类，不是选车实证 |
| C 含更新版 | 69 元（建议值） | B + 90 天内官方参数更新 2 次（建议值）+ 新增 2 款车 | 低于 79 元装修索引样本；更新承诺必须写清次数和期限 |

- 自动发货：网页链接 + 下载包；数字商品不退款的规则要在上架前写明
- 数据更新承诺只覆盖已列车型和写明的次数
- 参数与官方不一致：以官方为准，收到反馈后 7 天内（建议值）更正并更新版本号
- 不回答「该买哪台」，只解释表里的参数和计算


### ④ 7 天验证

| 天 | 动作 |
|---|---|
| D1 | 选定 4 款样板车（已完成：SU7、L6、EX30、Polestar 2），补齐国内官网能核验的空格 |
| D2 | 写 3 条笔记草稿（标题见下），截图用本页工具，不用厂商图片 |
| D3 | 你本人发第 1 条；我不代发 |
| D4 | 整理评论区问题，补到 FAQ；发第 2 条 |
| D5 | 做 39.9 元档的商品描述草稿（不上架，等你确认） |
| D6 | 发第 3 条；记录收藏、评论、私信咨询数 |
| D7 | 对照成功线 / 止损线做决定 |

- 成功线（建议值）：3 条笔记合计收藏 ≥ 150，或主动问「表在哪里 / 多少钱」的私信 ≥ 5 条
- 止损线（建议值）：7 天合计收藏 < 30 且 0 条购买咨询 → 停止售卖，把工具保留为作品集样例


### ⑤ 标题、样例、风险

- 标题：4 款新能源车座舱参数一张表，每格都标了官方出处
- 标题：落地价怎么算？新能源购置税减半封顶 1.5 万，我做了个计算器
- 标题：CLTC 和 WLTP 续航不能直接比：选车横评表踩过的 5 个坑
- 样例：封面：4 列参数表局部，绿色表头 + 奶白底
- 样例：第 2 页：「待核验」格子特写，说明为什么留空
- 样例：第 3 页：权重滑杆调完后的排名变化
- 样例：第 4 页：落地价计算器明细（税、减半、封顶）
- 样例：第 5 页：出处清单和采集日期
- 风险：参数只引用官方公开信息并注明采集日期
- 风险：不做购车建议承诺；页面、商品描述都写「不构成购车建议」
- 风险：不接受厂商利益；如有合作必须显式标注
- 风险：车企商标只做车型指称，不用 logo、官方图片和「官方合作」字样
- 风险：国际站参数（EX30、Polestar 2）不代表中国大陆配置，表里已标


## 02 年薪四档 AI 思维（推断）

| 档位 | 核心问题 | 评估闭环 | 对抗检查 | 目标函数 |
|---|---|---|---|---|
| 30–80w | 把一件事做对 | 表格每格都有出处；跑 t1–t3 自动检查 | 自己挑 3 个格子回到官网对一遍；故意改错一个值，看校验能不能拦住 | 错误格数 = 0；待核验格占比下降 |
| 100–300w | 把一类问题做成系统 | 数据文件 + Schema + 原文比对脚本 + 版本号，一次搭好，后面加车只填数据 | 让不懂车的人按说明加一款车，记录卡在哪一步；对比免费参数库找出口径冲突 | 新增一款车的时间（目标 < 30 分钟，建议值）；口径冲突全部有标注 |
| 500w–千万 | 把信任变成资产 | 「每格可追溯」作为品牌承诺，形成长期更新的数据产品和面试作品 | 请两位懂车的人挑错并公开更正记录；检查有没有任何格子会让人误以为是推荐 | 复购 / 续订率；更正响应时间；0 起投诉 |
| 上亿 | 把规则变成行业接口 | 可核验参数格式（值 + 原文 + 出处 + 日期）成为车企、媒体、消费者共用的交换格式 | 假设车企不配合、平台限流、数据被抄，商业模式是否还成立 | 被引用的次数；数据格式被第三方采用的数量 |


## 03 开源仓库

| # | 仓库 | commit | 日期（上海） | ★ | 许可 | 分项 | 总分 | 状态 | 可移植机制 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | ajv-validator/ajv | f177fe3 | 2026-04-24 21:46 | 14,902 | MIT
access-control-expose-headers: ETag, Link, Location, Retry-After, X-GitHub-OTP, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Used, X-RateLimit-Resource, X-RateLimit-Reset, X-OAuth-Scopes, X-Accepted-OAuth-Scopes, X-Poll-Interval, X-GitHub-Media-Type, X-GitHub-SSO, X-GitHub-Request-Id, Deprecation, Sunset, Warning
x-ratelimit-remaining: 23 | 34/27/16/8 | 85 | 实测通过 | JSON Schema 校验：有值必须带出处和日期，否则拒收 |
| 2 | chartjs/Chart.js | 027cc91 | 2026-12-07 02:04 | 67,865 | MIT | 33/27/13/10 | 83 | 实测通过 | 雷达图：spanGaps:false 让缺值断开而不是画成 0 |
| 3 | mholt/PapaParse | 86676d1 | 2026-12-14 18:41 | 13,615 | MIT | 32/28/14/9 | 83 | 实测通过 | CSV 解析：导出的中文、逗号、引号能原样读回 |
| 4 | dgtlmoon/changedetection.io | 6d7089f | 2026-12-17 02:09 | 36,474 | Apache-2.0
access-control-expose-headers: ETag, Link, Location, Retry-After, X-GitHub-OTP, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Used, X-RateLimit-Resource, X-RateLimit-Reset, X-OAuth-Scopes, X-Accepted-OAuth-Scopes, X-Poll-Interval, X-GitHub-Media-Type, X-GitHub-SSO, X-GitHub-Request-Id, Deprecation, Sunset, Warning
x-ratelimit-remaining: 24 | 34/20/17/9 | 80 | 源码或文档可见 | 监控网页变化并提醒：盯官方配置页，参数变了再更新 |
| 5 | frictionlessdata/frictionless-py | a89290d | 2026-11-24 19:54 | 864 | MIT
access-control-expose-headers: ETag, Link, Location, Retry-After, X-GitHub-OTP, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Used, X-RateLimit-Resource, X-RateLimit-Reset, X-OAuth-Scopes, X-Accepted-OAuth-Scopes, X-Poll-Interval, X-GitHub-Media-Type, X-GitHub-SSO, X-GitHub-Request-Id, Deprecation, Sunset, Warning
x-ratelimit-remaining: 32 | 30/24/15/9 | 78 | 源码或文档可见 | 数据包 + 表结构描述，适合把数据文件做成可交付的数据包 |
| 6 | apache/echarts | 51b1f21 | 2026-12-16 03:12 | 67,966 | Apache-2.0
access-control-expose-headers: ETag, Link, Location, Retry-After, X-GitHub-OTP, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Used, X-RateLimit-Resource, X-RateLimit-Reset, X-OAuth-Scopes, X-Accepted-OAuth-Scopes, X-Poll-Interval, X-GitHub-Media-Type, X-GitHub-SSO, X-GitHub-Request-Id, Deprecation, Sunset, Warning
x-ratelimit-remaining: 51 | 30/25/12/10 | 77 | 源码或文档可见 | 大数据量图表和雷达图，车型多时可替换 |
| 7 | observablehq/plot | fddb8ce | 2026-12-13 05:06 | 5,463 | ISC | 27/25/12/10 | 74 | 源码或文档可见 | 用少量代码做探索性图表，适合内部分析 |
| 8 | tabulator-tables/tabulator | 6a77caf | 2026-12-12 03:51 | 7,842 | MIT | 28/26/11/9 | 74 | 源码或文档可见 | 可排序、冻结列的表格，车型超过 10 款时用 |
| 9 | simonw/datasette | 1b5acfa | 2026-12-17 00:07 | 11,823 | Apache-2.0
access-control-expose-headers: ETag, Link, Location, Retry-After, X-GitHub-OTP, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Used, X-RateLimit-Resource, X-RateLimit-Reset, X-OAuth-Scopes, X-Accepted-OAuth-Scopes, X-Poll-Interval, X-GitHub-Media-Type, X-GitHub-SSO, X-GitHub-Request-Id, Deprecation, Sunset, Warning
x-ratelimit-remaining: 17 | 26/20/14/10 | 70 | 源码或文档可见 | 把数据发布成可查询网页 + API，适合数据量 ×100 时 |
| 10 | simonw/shot-scraper | f14311d | 2026-12-08 05:52 | 2,641 | Apache-2.0 | 24/20/15/9 | 68 | 源码或文档可见 | 命令行给官方页截图存档，作为出处证据 |
| 11 | vega/vega-lite | 3b5f5d4 | 2026-12-08 12:03 | 5,587 | BSD-3-Clause
access-control-expose-headers: ETag, Link, Location, Retry-After, X-GitHub-OTP, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Used, X-RateLimit-Resource, X-RateLimit-Reset, X-OAuth-Scopes, X-Accepted-OAuth-Scopes, X-Poll-Interval, X-GitHub-Media-Type, X-GitHub-SSO, X-GitHub-Request-Id, Deprecation, Sunset, Warning
x-ratelimit-remaining: 23 | 25/23/11/9 | 68 | 源码或文档可见 | 声明式图表语法，图表配置可以随数据一起存 |
| 12 | frappe/charts | be86503 | 2026-11-23 17:22 | 15,117 | MIT | 26/24/10/7 | 67 | 源码或文档可见 | 零依赖轻量图表 |
| 13 | microsoft/playwright | d4b2d94 | 2026-12-17 09:43 | 102,689 | Apache-2.0
access-control-expose-headers: ETag, Link, Location, Retry-After, X-GitHub-OTP, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Used, X-RateLimit-Resource, X-RateLimit-Reset, X-OAuth-Scopes, X-Accepted-OAuth-Scopes, X-Poll-Interval, X-GitHub-Media-Type, X-GitHub-SSO, X-GitHub-Request-Id, Deprecation, Sunset, Warning
x-ratelimit-remaining: 22 | 18/22/16/10 | 66 | 实测通过 | 浏览器自动测试：本页 t4 用它跑交互和 390px 检查 |
| 14 | simonw/git-history | f6bf5e2 | 2025-12-22 04:19 | 228 | Apache-2.0
access-control-expose-headers: ETag, Link, Location, Retry-After, X-GitHub-OTP, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Used, X-RateLimit-Resource, X-RateLimit-Reset, X-OAuth-Scopes, X-Accepted-OAuth-Scopes, X-Poll-Interval, X-GitHub-Media-Type, X-GitHub-SSO, X-GitHub-Request-Id, Deprecation, Sunset, Warning
x-ratelimit-remaining: 21 | 22/20/16/6 | 64 | 源码或文档可见 | 把数据文件的 git 历史变成可查询的变化记录 |
| 15 | dequelabs/axe-core | 2c38c3e | 2026-12-15 22:45 | 8,031 | MPL-2.0
access-control-expose-headers: ETag, Link, Location, Retry-After, X-GitHub-OTP, X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Used, X-RateLimit-Resource, X-RateLimit-Reset, X-OAuth-Scopes, X-Accepted-OAuth-Scopes, X-Poll-Interval, X-GitHub-Media-Type, X-GitHub-SSO, X-GitHub-Request-Id, Deprecation, Sunset, Warning
x-ratelimit-remaining: 42 | 18/22/14/9 | 63 | 实测通过 | 可访问性检查 |

每个仓库的评分卡：diagrams/repo-NN.svg；三分支图：diagrams/three-branch.svg

### Top 3 实测

| 仓库 | 版本 | 通过 |
|---|---|---|
| ajv | ajv@8.20.0 | 4/4 |
| PapaParse | papaparse@5.7.2 | 6/6 |
| Chart.js | chart.js@4.6.3 | 4/4 |

```
cd trials && npm i && node t1_core.mjs && node t2_quotes.mjs && node t3a_ajv.mjs && node t3b_papaparse.mjs && node t3c_chartjs.mjs
```

changedetection.io（未部署）：

```
docker run -d --restart always -p 127.0.0.1:5000:5000 -v datastore-volume:/datastore --name changedetection.io dgtlmoon/changedetection.io
# 然后在 http://127.0.0.1:5000 添加官方配置页 URL，检查频率建议 ≥ 24 小时（建议值），遵守 robots
```

最值得移植的机制：ajv 的「Schema 先行」：把「有值就要有出处和日期、没出处就必须写待核验」写成机器可检查的规则，任何人加车、改数据都要先过校验。第二是 changedetection.io 的「盯变化再更新」，用来兑现付费档 C 的更新承诺（尚未部署）。

### 排除

| 名称 | 原因 |
|---|---|
| ag-grid/ag-grid | 许可证混合（社区版 MIT + 企业版商业许可，API 返回 NOASSERTION），本方向用不到企业功能，体积也大 |
| SheetJS | 主仓库已迁出 GitHub，无法按「GitHub 最新 commit」口径核验，未纳入 |
| 车型参数爬虫类仓库 | 多数针对禁止爬取或条款不明的汽车网站，违背本方向数据规则，未检索纳入 |


## 04 第一性原理 7 问

1. **消费者真正要的是什么？** 两件事：这几台车差在哪，落地要花多少钱。参数再多，回答不了这两个问题也没用。
2. **最小可信单位是什么？** 一格数据 = 值 + 官方原文 + 链接 + 日期。少了任何一项，这格就不该显示数值。
3. **为什么不能把缺值当 0？** 当 0 会让信息少的车吃亏，排名就成了「谁官网写得多」，不是「谁配置好」。所以缺值不计分，另显示覆盖率。
4. **哪些比较本身是错的？** CLTC 和 WLTP 续航、增程纯电续航和纯电车续航、全景屏和单块中控屏。工具遇到不同口径直接不打分。
5. **成本结构是什么？** 钱主要花在核验上，开发只是一次性的。每款车首次核验约 1 小时（推断），之后只看变化。
6. **什么会让它失效？** 官方页改版、价格变动、车型停售。所以需要快照和版本号，而且价格永远写「以官方为准」。
7. **这对你的 HMI 主线有什么用？** 竞品横评是 HMI 设计师的日常工作。这套「出处 + 口径 + 权重」的方法可以直接写进作品集。

> 结论：值得做 7 天验证，但只卖「整理与计算」，不卖「数据担保」和「购车建议」。行动：① 你确认 4 款样板车和价格档位；② 补国内官网能核验的空格（SU7 屏幕尺寸、芯片等），仍拿不到的继续留空；③ 按 7 天计划写 3 条笔记草稿，由你本人发布。


## 05 网站与工具

- 横评：多车型并排、只看差异、出处编号、待核验标注
- 评分：权重滑杆、加权排名、数据覆盖率、雷达图（缺值断开）
- 选配：车价 + 选装 − 优惠 → 购置税（减半封顶）→ 保险/上牌/其他
- 导出：CSV / Markdown / JSON；本地存储
- AI 生成图片 3 张：media/hero-ai.jpg、media/cockpit-ai.jpg、media/swatch-ai.jpg（页面已标「AI 生成」；原图留在本地目录，页面用的是内嵌在 assets/img-data.js 里的压缩版）


## 06 100 倍放大

| 放大什么 | 规模 | 先坏掉的地方 | 要改的结构 |
|---|---|---|---|
| 数据量 ×100 | 4 款 → 400 款车型 | 手工摘录不可持续；需要每个官方页的抓取许可判断、快照存档和差异提醒（changedetection.io 思路），且必须保留「一格一出处」 | 数据层要从 JSON 换成可查询的库（datasette 思路），前端分页 |
| 用户量 ×100 | 几十人 → 几千人 | 静态页本身扛得住；风险在售后：参数更正请求会成倍增加 | 要有公开更正记录页和反馈表单模板 |
| 更新频率 ×100 | 季度 → 每周 | 价格和选装变化最快；需要只盯价格字段的轻量检查 | 版本号改成按日期，导出文件带版本 |
| 场景 ×100 | 选车 → 座舱 HMI 竞品库 | 同一格式可以放交互指标（16 的拆解结论、18 的语音用例） | 字段要分「官方参数」和「体验评测」两类，后者不能冒充官方 |
| 风险 ×100 | 被当成购车依据 | 一旦有人照表买车后发现配置不符，投诉成本高 | 免责声明前置、地区版本标注、价格永不预填未核验值 |


## 07 20 项风险

| # | 风险 | 等级 | 应对 | HMI 主线 |
|---|---|---|---|---|
| 1 | 参数过期 | 高 | 每格带采集日期；版本号；更新前跑 t2 | HMI 面试里展示「数据治理」意识，是加分项 |
| 2 | 国际站与国内配置不同 | 高 | EX30、Polestar 2 已标「国际站」 | 提醒自己：竞品分析要分市场 |
| 3 | 续航口径混比 | 高 | 不同口径不打分 | 体现对指标口径的敏感度 |
| 4 | 价格被当成报价 | 高 | 写「以官方为准」，国际站价格留空 | 无 |
| 5 | 被理解为购车推荐 | 中 | 不给推荐结论；免责声明 | 作品集里写成「横评方法」，不写「推荐」 |
| 6 | 商标使用不当 | 中 | 只做车型名指称，不用 logo 和官方图 | 作品集公开时同样适用 |
| 7 | 抓取违反网站规则 | 中 | 先查 robots；同站 3 秒 1 次；只取单页 | 体现合规意识 |
| 8 | 厂商利益影响 | 中 | 不接推广；如有合作显式标注 | 求职时避免和目标雇主产生利益冲突 |
| 9 | 用户把缺值当成「没有这项配置」 | 中 | 待核验 ≠ 无；页面多处说明 | 体现对空状态设计的理解 |
| 10 | 权重被操纵出想要的结论 | 中 | 导出时带权重；默认权重写明是建议值 | HMI 评审里讲清评分模型的局限 |
| 11 | 落地价计算偏差 | 中 | 公式公开；税率、换算标建议值和推断 | 无 |
| 12 | 数据被抄走 | 低 | 数据本身公开，卖的是整理和更新 | 公开数据反而方便作为作品集展示 |
| 13 | 小红书账号风控 | 中 | 不打开、不抓取；由你本人发布 | 保护个人账号，求职期更重要 |
| 14 | 售后纠纷 | 中 | 数字商品规则写在上架前；更正 7 天内（建议值） | 无 |
| 15 | 时间挤占求职主线 | 高 | 样板 4 款车封顶；7 天后按止损线决定 | 直接冲突：每周投入上限 4 小时（建议值） |
| 16 | 与 16 周刊重复 | 低 | 16 讲交互流程，28 讲参数和价格 | 两个方向可以合成一份作品集案例 |
| 17 | 车型停售或改款 | 中 | 车型名写清代际（新一代） | 无 |
| 18 | 增程车与纯电车比较不公平 | 中 | 能源类型单列；续航标「纯电」 | 体现分组比较的意识 |
| 19 | 页面在手机上看不全 | 中 | 390px 宽度测试；表格横向滚动 | HMI 同样重视小屏可读性 |
| 20 | 可访问性不足 | 低 | axe 检查；滑杆有文字值 | 体现无障碍意识 |


## 08 思维模型

1. **第一性原理**：把产品拆到「一格可信数据」
2. **逆向思维**：先列会让表失效的情况：过期、混口径、当推荐
3. **能力圈**：只做官方公开、你能看懂的座舱参数
4. **机会成本**：每周时间上限，避免挤占 HMI 求职
5. **二阶效应**：排名一旦被转发，就会被当成推荐 → 前置免责
6. **证伪**：故意编一个值，看 Schema 能不能拦住
7. **幸存者偏差**：官网写得多的车不该因此得分高 → 缺值不计分
8. **锚定效应**：起售价是锚，落地价才是真实成本
9. **奥卡姆剃刀**：15 个维度够用，不加满配参数库
10. **帕累托**：价格、屏幕、续航、辅助驾驶覆盖大部分决策（推断）
11. **边际成本**：多一款车的成本主要是核验时间
12. **飞轮**：更新 → 信任 → 续订 → 更多车型
13. **护城河**：参数谁都能抄，逐格出处和公开的更正记录抄不走
14. **最小可行**：4 款车先验证
15. **安全边际**：成功线和止损线都定得保守
16. **地图不是疆域**：参数表不是实车体验
17. **激励**：不收厂商钱，才能保持中立
18. **复利**：数据格式和方法 20 年都能用，车型会换
19. **反脆弱**：官方改版反而让「有快照的版本」更有价值
20. **系统思维**：数据、校验、展示、更新连成一圈，哪一环断了表就会过期

补充：

- **口径一致性**：所有比较先问「是不是同一把尺子」
- **空状态设计**：「待核验」本身是一种交互状态，要设计得清楚
- **可追溯性**：每个结论都能回到原文


## 09 5 轮去 AI 味

- 第 1 轮 交互：取消勾选后卡片还像选中：写 t4 时发现，取消某款车后表格已经变了，但车型卡片的绿色顶边和选中样式还在，看起来像没取消成功。 → change 事件里同步切换每张卡片的选中样式，并在 t4a 加一条断言。（t4a：「取消的车型卡片去掉选中样式」通过）
- 第 2 轮 文案：去掉对仗句和破折号：_content.py 里 5 处「不是……而是……」式对仗、1 处破折号、1 处空泛的「闭环」，读起来像模板；页面工具里「以下维度本次不计分 —— 」也带破折号。 → 改成直接陈述，例如「参数谁都能抄，逐格出处和公开的更正记录抄不走」；skipNote 改成「本次不计分的维度：」。（脚本统计：「不是……而是」对仗 0 处，破折号 0 处）
- 第 3 轮 可访问性：铜色字对比度不足、表格容器键盘进不去：axe 报 50 处 color-contrast（铜色 #a2742c 在奶白底上偏浅：页眉、SPEC 编号、出处编号、待核验标签）和 scrollable-region-focusable（可横向滚动的表格键盘无法聚焦）。 → 铜色改为 #7a5418（SVG、雷达图同步）；所有表格容器加 tabindex=0、role=region 和说明文字。（axe 复测：这两类违规清零）
- 第 4 轮 稳定性：测试卡死占住浏览器锁、区域标签重复、404：t4 等待懒加载图片的 Promise 永不返回，占住共享浏览器锁约 24 分钟，挡住了其他方向的测试；修好后 axe 又报 landmark-unique（两张表的区域标签都叫「档位…」），控制台有 1 个 favicon 404；「只看差异」用例用 4 款车测，恰好没有相同行，断言写错。 → 图片等待加 4 秒超时、脚本加 200 秒总超时并用 timeout 包裹；结束我自己卡住的进程；表格标签加序号；加空 favicon；「只看差异」改用 EX30 vs Polestar 2 测（两边都有 OTA）。（t4：29/29；控制台 0 错误）
- 第 5 轮 扫读：价格难读、待核验格子太吵：截图复查：起售价显示成「219900 元」，要数位数；28 个待核验格子大多重复写「官方页未写明」，整列都是同一句灰字，真正有用的说明（如「国际站无人民币价格」）被淹没。 → 价格加千分位（219,900 元，CSV 同步）；默认说明不再逐格重复，改在工具开头说明一次「灰色斜纹格 = 官方页没写」；只保留有具体信息的说明。（t1 13/13、t3b 6/6、t4 复测通过；截图复查）


## 10 数据出处

- [小米汽车官网 新一代 SU7 车型页](https://www.xiaomiev.com/su7)，采集 2026-12-17；robots.txt 返回 404（未声明禁止）；页面 meta noindex，仅单次访问不做抓取；快照 sources/snapshots/xiaomi-su7.md
- [理想汽车官网 新一代理想 L6 车型页](https://www.lixiang.com/l6)，采集 2026-12-17；robots.txt：User-agent:* 无 Disallow；快照 sources/snapshots/lixiang_com_l6.md
- [Volvo Cars International EX30 Specifications（国际站）](https://www.volvocars.com/intl/cars/ex30-electric/specifications/)，采集 2026-12-17；robots.txt 未禁止 /intl/cars/；快照 sources/snapshots/volvo-ex30-specs.md
- [Polestar 2 Tech Specs（global 站）](https://www.polestar.com/global/polestar-2/specifications/)，采集 2026-12-17；robots.txt：Allow: /；快照 sources/snapshots/polestar-2-specs.md
- [财政部 税务总局 工业和信息化部公告2023年第10号（中国政府网）](https://www.gov.cn/zhengce/zhengceku/202306/content_6887734.htm)，采集 2026-12-17；政府公开文件；快照 sources/snapshots/gov-nev-purchase-tax-2023-10.md


### 车型数据（每格）

| 车型 | 参数 | 值 | 官方原文 / 说明 |
|---|---|---|---|
| 小米 SU7（新一代） | 官方起售价 | 219900 | 21.99万起 |
| 小米 SU7（新一代） | 中控 / 主屏 | 待核验 | 官方页未写明 |
| 小米 SU7（新一代） | 仪表屏 | 待核验 | 官方页未写明 |
| 小米 SU7（新一代） | 后排屏 | 待核验 | 官方页未写明 |
| 小米 SU7（新一代） | 座舱芯片 | 待核验 | 官方页未写明 |
| 小米 SU7（新一代） | 车机系统 | Xiaomi HyperOS 澎湃智能座舱 | 小米澎湃智能座舱 … 了解Xiaomi HyperOS 澎湃智能座舱 |
| 小米 SU7（新一代） | 语音助手 | 小爱语音大模型 | 行业领先的小爱语音大模型，结合全车感知能力 |
| 小米 SU7（新一代） | 激光雷达 | True | 全系标配激光雷达 |
| 小米 SU7（新一代） | 辅助驾驶芯片 / 算力 | 700TOPS 辅助驾驶算力（芯片型号未写明） | 全系标配700TOPS辅助驾驶算力 |
| 小米 SU7（新一代） | 扬声器（最高配） | 25 | 标准版/Pro版升级14扬声器，Max版标配25扬声器 |
| 小米 SU7（新一代） | 续航（最高版本） | 902 | CLTC续航里程最长可达902km |
| 小米 SU7（新一代） | 0–100 km/h（最快版本） | 待核验 | 官方页未写明 |
| 小米 SU7（新一代） | 空调物理按键 | True | 横向物理按键布局，可调节空调温度、风量，支持自定义功能 |
| 小米 SU7（新一代） | Apple CarPlay | 待核验 | 官网写「苹果用户…体验持续提升」，未写明 CarPlay |
| 小米 SU7（新一代） | OTA 升级 | 待核验 | 官方页未写明 |
| 理想 L6（新一代） | 官方起售价 | 249800 | 新一代理想L6 全国统一零售价 24.98 万元 |
| 理想 L6（新一代） | 中控 / 主屏 | 29 | 29英寸6K全景屏 |
| 理想 L6（新一代） | 仪表屏 | 待核验 | 全景屏一体化，官方未单列仪表 |
| 理想 L6（新一代） | 后排屏 | 21 英寸 4K 娱乐屏 | 二排21英寸超级大屏，4K分辨率 |
| 理想 L6（新一代） | 座舱芯片 | 高通 8797 | 车机芯片 高通8797 |
| 理想 L6（新一代） | 车机系统 | 待核验 | 官方页未写明 |
| 理想 L6（新一代） | 语音助手 | 待核验 | 官网仅写冰箱支持语音开启 |
| 理想 L6（新一代） | 激光雷达 | True | 激光雷达 ATL-P高性能 |
| 理想 L6（新一代） | 辅助驾驶芯片 / 算力 | 马赫 M100 芯片（算力未写明） | 自研芯片 马赫M100芯片 |
| 理想 L6（新一代） | 扬声器（最高配） | 19 | 全车19个扬声器，峰值总功率1920W |
| 理想 L6（新一代） | 续航（最高版本） | 300 | CLTC纯电续航 300公里 / CLTC综合续航 1250公里 |
| 理想 L6（新一代） | 0–100 km/h（最快版本） | 5.4 | 智能全时四驱，5.4秒百公里加速 |
| 理想 L6（新一代） | 空调物理按键 | 待核验 | 官方页未写明 |
| 理想 L6（新一代） | Apple CarPlay | 待核验 | 官方页未写明 |
| 理想 L6（新一代） | OTA 升级 | 待核验 | 官方页未写明 |
| Volvo EX30 | 官方起售价 | 待核验 | 国际站无人民币价格 |
| Volvo EX30 | 中控 / 主屏 | 12.3 | 12.3-inch centre display |
| Volvo EX30 | 仪表屏 | 待核验 | 官方页未写明 |
| Volvo EX30 | 后排屏 | 待核验 | 官方页未写明 |
| Volvo EX30 | 座舱芯片 | 待核验 | 官方页未写明 |
| Volvo EX30 | 车机系统 | Google built-in | Google built-in |
| Volvo EX30 | 语音助手 | 待核验 | 页面只写 Google built-in，未单列语音助手 |
| Volvo EX30 | 激光雷达 | 待核验 | 官方页未写明 |
| Volvo EX30 | 辅助驾驶芯片 / 算力 | 待核验 | 官方页未写明 |
| Volvo EX30 | 扬声器（最高配） | 待核验 | 列出 Harman Kardon Premium Sound，未写数量 |
| Volvo EX30 | 续航（最高版本） | 475 | P3 Long Range Electric — Electric range (combined) — Up to 475 km |
| Volvo EX30 | 0–100 km/h（最快版本） | 3.6 | P8 AWD Electric — 0-100 km/h 3.6 s |
| Volvo EX30 | 空调物理按键 | 待核验 | 官方页未写明 |
| Volvo EX30 | Apple CarPlay | 无线 CarPlay / Android Auto | Wireless Apple CarPlay and Android Auto |
| Volvo EX30 | OTA 升级 | True | Over-the-air updates (OTA) |
| Polestar 2 | 官方起售价 | 待核验 | global 站无人民币价格 |
| Polestar 2 | 中控 / 主屏 | 11.2 | Centre display 11,2" display area LCD screen |
| Polestar 2 | 仪表屏 | 12.3 英寸 LCD | Driver display 12,3" display area LCD screen |
| Polestar 2 | 后排屏 | 待核验 | 官方页未写明 |
| Polestar 2 | 座舱芯片 | 待核验 | 官方页未写明 |
| Polestar 2 | 车机系统 | Android Automotive OS（Polestar 界面） | Androidᵀᴹ Automotive OS / Polestar-developed interface |
| Polestar 2 | 语音助手 | Google Assistant（列在 Connected services plus 应用中） | Plus allows access to third party apps from Google Play³, such as … Google Assistant³ |
| Polestar 2 | 激光雷达 | 待核验 | 官方页未写明 |
| Polestar 2 | 辅助驾驶芯片 / 算力 | 待核验 | 官方页未写明 |
| Polestar 2 | 扬声器（最高配） | 14 | Bowers & Wilkins 1350-watt amplifier 14 interior speakers |
| Polestar 2 | 续航（最高版本） | 659 | Long range Single motor — Range² 659 km |
| Polestar 2 | 0–100 km/h（最快版本） | 4.2 | Long range Dual motor with Performance pack — 0-100 km/h 4.2 seconds |
| Polestar 2 | 空调物理按键 | 待核验 | 官方页未写明 |
| Polestar 2 | Apple CarPlay | 有线 CarPlay | Apple CarPlay (wired)³ |
| Polestar 2 | OTA 升级 | True | Over-the-air (OTA) updates |


## 11 验证

| 检查 | 结果 | 结论 |
|---|---|---|
| t1 核心计算单元测试 | 13/13 | 通过 |
| t2 官方原文 ↔ 快照逐格比对 | 60/60 | 通过 |
| t3a ajv 数据校验 | 4/4 | 通过 |
| t3b PapaParse CSV 往返 | 6/6 | 通过 |
| t3c Chart.js 雷达图 | 4/4 | 通过 |
| t4a 横评表与出处 | 8/8 | 通过 |
| t4b 权重与评分 | 3/3 | 通过 |
| t4c 落地价计算 | 6/6 | 通过 |
| t4d 导出与本地保存 | 4/4 | 通过 |
| t4e 页面结构与图片 | 4/4 | 通过 |
| t4f axe 可访问性 | 1/1 | 通过 |
| t4g 390px 宽度 | 3/3 | 通过 |

没有真实销售数据；售卖价值待 7 天验证。
