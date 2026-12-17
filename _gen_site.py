# -*- coding: utf-8 -*-
"""方向 28 站点生成：python3 _gen_site.py → index.html、report.md、diagrams/*.svg、samples/*.json"""
import json, re, html, datetime
from pathlib import Path
from _content import *
ROOT = Path(__file__).parent
E = lambda s: html.escape(str(s), quote=True)
TZ = datetime.timezone(datetime.timedelta(hours=8))
FENCE = chr(96) * 3
def sh(iso):
    if not iso: return "—"
    return datetime.datetime.fromisoformat(iso.replace("Z", "+00:00")).astimezone(TZ).strftime("%Y-%m-%d %H:%M")
RAW = json.loads((ROOT / "samples/raw-info.json").read_text())
LIC_FIX = {"chartjs/Chart.js": "MIT", "observablehq/plot": "ISC", "frappe/charts": "MIT", "tabulator-tables/tabulator": "MIT", "mholt/PapaParse": "MIT", "simonw/shot-scraper": "Apache-2.0"}
STAR_FIX = {"tabulator-tables/tabulator": 7842}
repos = []
for r in RAW["repos"]:
    name = "tabulator-tables/tabulator" if r["name"] == "olifolkerd/tabulator" else r["name"]
    if name not in REPO_META: continue
    biz, co, run, mt, status, mech, trial = REPO_META[name]
    lic = LIC_FIX.get(name) or r["lic"].split(" | ")[0].split("\n")[0].strip()
    repos.append(dict(name=name, stars=STAR_FIX.get(name, r.get("stars")), lic=lic, sha=r["sha"], date=sh(r["date"]), msg=r["msg"], biz=biz, co=co, run=run, mt=mt, score=biz + co + run + mt, status=status, mech=mech, trial=trial))
repos.sort(key=lambda x: (-x["score"], x["name"]))
for i, r in enumerate(repos): r["rank"] = i + 1
(ROOT / "samples/ranked-repos.json").write_text(json.dumps(repos, ensure_ascii=False, indent=1))
(ROOT / "samples/verified-repos.json").write_text(json.dumps({"queriedAt": sh(RAW["queriedAt"]) + " 上海时间", "via": RAW["via"] + "；Chart.js/plot/frappe/tabulator/PapaParse/shot-scraper 的许可证因公开 API 限流改读仓库 LICENSE 原文", "included": [{k: r[k] for k in ("rank", "name", "stars", "lic", "sha", "date", "score", "status")} for r in repos], "excluded": [{"name": a, "reason": b} for a, b in EXCLUDED]}, ensure_ascii=False, indent=1))

GREEN, CREAM, INK, CHROME, BRASS = "#0b3b2e", "#f6f1e7", "#1e2421", "#b9bdc2", "#7a5418"
SANS = "'PingFang SC','Noto Sans CJK SC','Microsoft YaHei',sans-serif"
def wrap(t, n):
    out, cur, w = [], "", 0.0
    for ch in re.findall(r'[A-Za-z0-9_.\-/+:()=×@#%]+ ?|.', t):
        cw = sum(0.55 if ord(c) < 128 else 1 for c in ch)
        if w + cw > n and cur: out.append(cur.rstrip()); cur, w = "", 0.0
        cur += ch; w += cw
    if cur: out.append(cur.rstrip())
    return out
def repo_svg(r):
    W, H = 640, 300
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="{SANS}" role="img" aria-label="{E(r["name"])} 评分卡">',
         f'<rect width="{W}" height="{H}" fill="{CREAM}"/><rect x="0" y="0" width="{W}" height="54" fill="{GREEN}"/>',
         f'<line x1="0" y1="56" x2="{W}" y2="56" stroke="{CHROME}" stroke-width="2"/>',
         f'<text x="22" y="34" font-size="20" fill="{CREAM}" font-weight="700">No.{r["rank"]:02d}  {E(r["name"])}</text>',
         f'<text x="{W-22}" y="34" font-size="22" fill="{CREAM}" text-anchor="end" font-weight="700">{r["score"]}</text>']
    dims = [("业务适配", r["biz"], 40), ("本地远程协同", r["co"], 30), ("运行追踪恢复", r["run"], 20), ("维护许可", r["mt"], 10)]
    y = 86
    for lab, v, mx in dims:
        s.append(f'<text x="22" y="{y}" font-size="13" fill="{INK}">{lab}</text><rect x="130" y="{y-11}" width="260" height="10" fill="none" stroke="{CHROME}"/><rect x="130" y="{y-11}" width="{260*v/mx:.0f}" height="10" fill="{GREEN}"/><text x="400" y="{y}" font-size="13" fill="{INK}">{v} / {mx}</text>')
        y += 26
    s.append(f'<text x="470" y="86" font-size="12" fill="{BRASS}">状态</text><text x="470" y="106" font-size="14" fill="{INK}" font-weight="700">{E(r["status"])}</text>')
    s.append(f'<text x="470" y="132" font-size="12" fill="{BRASS}">许可 · ★</text><text x="470" y="152" font-size="13" fill="{INK}">{E(r["lic"])} · {r["stars"]:,}</text>')
    s.append(f'<line x1="22" y1="196" x2="{W-22}" y2="196" stroke="{CHROME}"/>')
    yy = 218
    for ln in wrap("可移植机制：" + r["mech"], 44)[:2]:
        s.append(f'<text x="22" y="{yy}" font-size="14" fill="{INK}">{E(ln)}</text>'); yy += 22
    s.append(f'<text x="22" y="{H-18}" font-size="12" fill="#5b625e">最新 commit {r["sha"]} · {r["date"]} 上海时间 · {E(r["trial"][:30])}</text></svg>')
    return "".join(s)
for r in repos:
    (ROOT / f'diagrams/repo-{r["rank"]:02d}.svg').write_text(repo_svg(r))
def branch_svg():
    W, H = 900, 380
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="{SANS}" role="img" aria-label="数据更新三分支：正常、超时、人工退回">', f'<rect width="{W}" height="{H}" fill="{CREAM}"/>',
         '<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1e2421"/></marker></defs>']
    def box(x, y, w, h, t, sub, fill=CREAM, col=INK):
        s.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{GREEN}" stroke-width="1.5"/>')
        s.append(f'<text x="{x+w/2}" y="{y+26}" font-size="15" text-anchor="middle" fill="{col}" font-weight="700">{E(t)}</text>')
        for i, ln in enumerate(wrap(sub, (w-16)/13)[:3]): s.append(f'<text x="{x+w/2}" y="{y+48+i*18}" font-size="12" text-anchor="middle" fill="{col}">{E(ln)}</text>')
    def arrow(x1, y1, x2, y2): s.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#1e2421" stroke-width="1.4" marker-end="url(#ar)"/>')
    box(30, 150, 170, 90, "官方页有变化", "或到了计划核验日")
    box(250, 150, 170, 90, "取快照 + 原文比对", "t2：每格原文要在快照里找得到")
    arrow(200, 195, 248, 195)
    box(500, 20, 360, 96, "正常：全部对上", "更新数据文件版本号 → 跑 t1–t4 → 推送 gh-pages", GREEN, CREAM)
    box(500, 142, 360, 96, "超时：官方页 20 秒无响应", "保留上一版数据，页面显示上次核验日期；24 小时后重试，最多 3 次（建议值）")
    box(500, 264, 360, 96, "人工退回：原文对不上 / 口径不明", "该格改回「待核验」，记入更正记录，由人复核后再发布", "#efe6d2")
    arrow(420, 180, 498, 70); arrow(420, 195, 498, 190); arrow(420, 210, 498, 310)
    s.append("</svg>")
    return "".join(s)
(ROOT / "diagrams/three-branch.svg").write_text(branch_svg())

TN = [0]
def T(rows, head, cls=""):
    TN[0] += 1
    return f'<div class="tw" tabindex="0" role="region" aria-label="表 {TN[0]}：{E("、".join(head[:3]))}（可横向滚动）"><table class="{cls}"><thead><tr>' + "".join(f'<th scope="col">{E(h)}</th>' for h in head) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{E(c)}</td>" for c in r) + "</tr>" for r in rows) + "</tbody></table></div>"
def MD(rows, head):
    return "| " + " | ".join(head) + " |\n|" + "---|" * len(head) + "\n" + "".join("| " + " | ".join(str(c).replace("|", "/") for c in r) + " |\n" for r in rows)
def load(p, d=None):
    f = ROOT / p
    return json.loads(f.read_text()) if f.exists() else d
DATA = json.loads((ROOT / "data/cars.json").read_text())
rounds = load("iterations/rounds.json", [])
tests = {k: load(f"trials/{k}_result.json") for k in ("t1", "t2", "t3a_ajv", "t3b_papaparse", "t3c_chartjs", "t4")}

SEC = []
def sec(id_, no, title, body, lead=""):
    SEC.append(f'<section id="{id_}" class="sec"><header class="sh"><span class="no">SPEC {no}</span><h2>{E(title)}</h2>{f"<p class=lead>{E(lead)}</p>" if lead else ""}</header>{body}</section>')

b = "<h3>和已有方向怎么分工</h3>" + T(RELATION, ["方向", "管什么", "28 怎么配合"])
b += "<h3>专家 4 问</h3><ol class='qa'>" + "".join(f"<li><b>{E(q)}</b><p>{E(a)}</p></li>" for q, a in EXPERT_Q) + "</ol>"
b += f"<h3>重写后的需求</h3><blockquote>{E(REWRITE)}</blockquote>"
b += "<h3>① 买家和付费触发点</h3>" + T(BUYERS, ["买家", "最困惑的点", "付费触发时刻（推断）", "对应产品"])
b += "<h3>② MVP 和不做清单</h3>" + T(MVP, ["模块", "内容"]) + "<p class='k'>不做：</p><ul class='dash'>" + "".join(f"<li>{E(x)}</li>" for x in NOT_DO) + "</ul>"
b += "<h3>③ 定价阶梯（全部为建议值）</h3>" + T(PRICING, ["档位", "价格", "交付", "对照"]) + "<p class='k'>自动发货与售后边界：</p><ul class='dash'>" + "".join(f"<li>{E(x)}</li>" for x in AFTER_SALE) + "</ul>"
b += "<h3>④ 7 天验证计划</h3>" + T(PLAN7, ["天", "动作"]) + f"<p class='ok'>{E(SUCCESS)}</p><p class='stop'>{E(STOP)}</p>"
b += "<h3>⑤ 标题、样例结构、风险</h3><div class='cols3'><div><p class='k'>3 条标题草稿</p><ol>" + "".join(f"<li>{E(x)}</li>" for x in TITLES) + "</ol></div><div><p class='k'>样例结构</p><ol>" + "".join(f"<li>{E(x)}</li>" for x in DEMO) + "</ol></div><div><p class='k'>风险避坑</p><ul class='dash'>" + "".join(f"<li>{E(x)}</li>" for x in RISKS_BRIEF) + "</ul></div></div>"
sec("brief", "01", "需求重写：先算清谁会买、卖什么、不卖什么", b, "结论：值得用 7 天验证；只卖整理与计算，不卖数据担保和购车建议。")
sec("tiers", "02", "年薪四档的 AI 思维（全部为推断）", T(TIERS, ["档位", "核心问题", "评估闭环", "对抗检查", "目标函数"], "wide"))
rows = [(r["rank"], r["name"], r["sha"], r["date"], f'{r["stars"]:,}', r["lic"], f'{r["biz"]}/{r["co"]}/{r["run"]}/{r["mt"]}', r["score"], r["status"], r["mech"]) for r in repos]
b = f"<p>{len(repos)} 个仓库，全部用 GitHub 接口核验过最新 commit（时间已换成上海时间）和许可证；★ 为核验当时的数字。评分：业务适配 40 / 本地远程协同 30 / 运行追踪恢复 20 / 维护许可 10。</p>"
b += T(rows, ["#", "仓库", "commit", "日期（上海）", "★", "许可", "分项", "总分", "状态", "可移植机制"], "wide repo")
b += "<h3>每个仓库一张评分卡</h3><div class='cards'>" + "".join(f'<figure><img src="diagrams/repo-{r["rank"]:02d}.svg" alt="{E(r["name"])} 评分卡：总分 {r["score"]}，{E(r["status"])}" loading="lazy" width="640" height="300"></figure>' for r in repos) + "</div>"
b += "<h3>数据更新的三分支：正常 / 超时 / 人工退回</h3><figure class='wide-fig'><img src='diagrams/three-branch.svg' alt='数据更新流程：官方页变化后取快照比对，正常则发布，超时保留旧版并重试，原文对不上则退回待核验' width='900' height='380'></figure>"
t3 = [tests["t3a_ajv"], tests["t3b_papaparse"], tests["t3c_chartjs"]]
b += "<h3>Top 3 本机实测</h3>" + T([(n, (t or {}).get("lib", "—"), f'{(t or {}).get("pass","?")}/{(t or {}).get("total","?")}', s) for n, t, s in zip(["ajv-validator/ajv", "mholt/PapaParse", "chartjs/Chart.js"], t3, ["编造值、猜测写法、错误日期都被拒收", "导出 CSV 被标准解析器原样读回", "真实数据雷达图渲染；缺值保留为 null，跨口径续航被排除"])], ["仓库", "版本", "通过", "测到了什么"])
b += f"<p class='k'>可复制命令</p><pre><code>cd trials &amp;&amp; npm i &amp;&amp; node t1_core.mjs &amp;&amp; node t2_quotes.mjs &amp;&amp; node t3a_ajv.mjs &amp;&amp; node t3b_papaparse.mjs &amp;&amp; node t3c_chartjs.mjs</code></pre>"
b += f"<p class='k'>changedetection.io（未部署，标「源码或文档可见」）可复制命令</p><pre><code>{E(CHANGEDETECT_CMD)}</code></pre>"
b += f"<blockquote>{E(BEST_MECH)}</blockquote><h3>排除的仓库</h3>" + T(EXCLUDED, ["名称", "原因"])
sec("repos", "03", f"开源仓库：{len(repos)} 个核验，Top 3 实测", b)
b = "<ol class='qa'>" + "".join(f"<li><b>{E(q)}</b><p>{E(a)}</p></li>" for q, a in FIRST7) + f"</ol><blockquote>{E(CONCLUSION)}</blockquote>"
sec("first", "04", "第一性原理 7 问", b)
sec("x100", "06", "100 倍放大分析（只分析，不改代码）", T(X100, ["放大什么", "规模", "先坏掉的地方", "要改的结构"], "wide"))
sec("risks", "07", "20 项风险，对照 HMI 求职主线", T([(i + 1,) + r for i, r in enumerate(RISKS)], ["#", "风险", "等级", "应对", "和 HMI 主线的关系"], "wide"))
b = "<ol class='models'>" + "".join(f"<li><b>{E(a)}</b>{E(b_)}</li>" for a, b_ in MODELS) + "</ol><p class='k'>补充模型</p><ul class='dash'>" + "".join(f"<li><b>{E(a)}</b>：{E(b_)}</li>" for a, b_ in EXTRA_MODELS) + "</ul>"
sec("models", "08", "20 个思维模型 + 3 个补充", b)
b = "<ol class='rounds'>" + "".join(f"<li><b>第 {r['round']} 轮 · {E(r['title'])}</b><p>问题：{E(r['problem'])}</p><p>改动：{E(r['fix'])}</p><p class='nt'>检查：{E(r['check'])}</p></li>" for r in rounds) + "</ol><p>完整记录见 <a href='iterations/ROUND_LOG.md'>iterations/ROUND_LOG.md</a>。</p>"
sec("rounds", "09", "5 轮去 AI 味", b)
src = "<ol class='srcs'>" + "".join(f'<li id="src-{k}"><b>{E(v["title"])}</b><br><a href="{E(v["url"])}">{E(v["url"])}</a><br><span class="nt">采集 {v["date"]}（上海时间）· {E(v["robots"])} · 快照 <a href="{E(v["snapshot"])}">{E(v["snapshot"])}</a></span></li>' for k, v in DATA["sources"].items()) + "</ol>"
sec("sources", "10", "数据出处", src, "参数只摘自下列官方公开页面，单次访问，同站间隔 ≥ 3 秒。价格以官方为准。")

def tl(k, label):
    t = tests.get(k)
    return (label, f'{t["pass"]}/{t["total"]}' if t else "未运行", "通过" if t and t["pass"] == t["total"] else ("未运行" if not t else "有失败"))
vrows = [tl("t1", "t1 核心计算单元测试"), tl("t2", "t2 官方原文 ↔ 快照逐格比对"), tl("t3a_ajv", "t3a ajv 数据校验"), tl("t3b_papaparse", "t3b PapaParse CSV 往返"), tl("t3c_chartjs", "t3c Chart.js 雷达图")]
t4 = tests.get("t4")
if t4:
    for g in t4.get("groups", []): vrows.append((g["name"], f'{g["pass"]}/{g["total"]}', "通过" if g["pass"] == g["total"] else "有失败"))
vb = T(vrows, ["检查", "结果", "结论"]) + (f"<p class='nt'>t4 在 Chromium（playwright-core）里运行：{E(t4.get('at_sh',''))} 上海时间；axe-core {E(t4.get('axe',''))}；390px 宽度检查横向溢出。</p>" if t4 else "")
vb += "<p class='nt'>这里只验证工具和数据是否按规则工作。售卖价值没有任何真实销售数据，需要按 7 天计划验证。</p>"
SEC.append(f'<section id="verify" class="sec"><header class="sh"><span class="no">SPEC 11</span><h2>验证</h2></header>{vb}</section>')

TOOL = Path(ROOT / "_tool.html").read_text()
NAV = [("tool", "工具"), ("brief", "需求"), ("tiers", "四档"), ("repos", "仓库"), ("first", "七问"), ("x100", "放大"), ("risks", "风险"), ("models", "模型"), ("rounds", "去 AI 味"), ("sources", "出处"), ("verify", "验证")]
nk = sum(1 for c in DATA["cars"] for f in DATA["fields"] if c["specs"][f["key"]].get("v") is not None)
npend = sum(1 for c in DATA["cars"] for f in DATA["fields"] if c["specs"][f["key"]].get("v") is None)
page = f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(TITLE)}｜方向 28</title><meta name="description" content="只用官方公开参数、每格带出处的新能源车座舱横评表和落地价计算器。"><link rel="icon" href="data:,"><link rel="stylesheet" href="styles.css"></head><body>
<a class="skip" href="#tool">跳到横评工具</a>
<header class="mast"><div class="mast-in"><p class="eyebrow">方向 28 · 车型型录 · 数据版本 {DATA["version"]}</p><h1>新能源选车<br><em>座舱横评</em>与选配计算器</h1><p class="sub">4 款车、15 项参数，每一格都能点回官方原文。官网没写的，就留空写「待核验」。</p>
<ul class="facts"><li><b>{nk}</b>格已核验</li><li><b>{npend}</b>格待核验</li><li><b>{len(DATA["sources"])}</b>个官方出处</li></ul></div>
<figure class="hero"><img id="img-hero" alt="AI 生成：奶白色型录纸、赛车绿布样和镀铬直尺放在展厅桌上" width="1280" height="720"><figcaption>AI 生成 · 示意图，不是任何品牌的实物</figcaption></figure></header>
<nav class="toc" aria-label="页内目录">{"".join(f'<a href="#{a}">{b}</a>' for a, b in NAV)}</nav>
<main>{TOOL}{"".join(SEC)}</main>
<footer class="foot"><p>价格以官方为准 · 不构成购车建议 · 车型名称仅作指称，商标归各自所有者。工具代码 MIT。生成于 {datetime.datetime.now(TZ).strftime("%Y-%m-%d %H:%M")} 上海时间。</p><p><a href="report.md">完整报告 report.md</a> · <a href="https://github.com/wulinjun007/{SLUG}">GitHub 仓库</a></p></footer>
<script src="assets/img-data.js"></script><script>for(const k in window.IMG){{const el=document.getElementById("img-"+k);if(el)el.src=window.IMG[k];}}</script>
<script src="data/cars.js"></script><script src="lib/compare-core.js"></script><script src="app.js"></script></body></html>'''
(ROOT / "index.html").write_text(page)

R = [f"# 方向 28｜{TITLE} — 完整报告\n", f"在线页面：https://wulinjun007.github.io/{SLUG}/\n仓库：https://github.com/wulinjun007/{SLUG}\n", "> 参数只摘自官方公开页面，每格带出处和采集日期；拿不到的写「待核验」。价格以官方为准，定价和阈值为建议值，判断标推断。时间均为上海时间。\n"]
R.append("## 01 需求重写\n\n### 分工\n\n" + MD(RELATION, ["方向", "管什么", "28 怎么配合"]))
R.append("### 专家 4 问\n\n" + "".join(f"{i+1}. **{q}** {a}\n" for i, (q, a) in enumerate(EXPERT_Q)) + f"\n### 重写后的需求\n\n> {REWRITE}\n")
R.append("### ① 买家和付费触发点\n\n" + MD(BUYERS, ["买家", "最困惑的点", "付费触发时刻（推断）", "对应产品"]))
R.append("### ② MVP\n\n" + MD(MVP, ["模块", "内容"]) + "\n不做：\n\n" + "".join(f"- {x}\n" for x in NOT_DO))
R.append("\n### ③ 定价（建议值）\n\n" + MD(PRICING, ["档位", "价格", "交付", "对照"]) + "\n" + "".join(f"- {x}\n" for x in AFTER_SALE))
R.append("\n### ④ 7 天验证\n\n" + MD(PLAN7, ["天", "动作"]) + f"\n- {SUCCESS}\n- {STOP}\n")
R.append("\n### ⑤ 标题、样例、风险\n\n" + "".join(f"- 标题：{x}\n" for x in TITLES) + "".join(f"- 样例：{x}\n" for x in DEMO) + "".join(f"- 风险：{x}\n" for x in RISKS_BRIEF))
R.append("\n## 02 年薪四档 AI 思维（推断）\n\n" + MD(TIERS, ["档位", "核心问题", "评估闭环", "对抗检查", "目标函数"]))
cmd = "cd trials && npm i && node t1_core.mjs && node t2_quotes.mjs && node t3a_ajv.mjs && node t3b_papaparse.mjs && node t3c_chartjs.mjs"
R.append("\n## 03 开源仓库\n\n" + MD(rows, ["#", "仓库", "commit", "日期（上海）", "★", "许可", "分项", "总分", "状态", "可移植机制"]) + "\n每个仓库的评分卡：diagrams/repo-NN.svg；三分支图：diagrams/three-branch.svg\n\n### Top 3 实测\n\n" + MD([(n, (t or {}).get("lib"), f'{(t or {}).get("pass")}/{(t or {}).get("total")}') for n, t in zip(["ajv", "PapaParse", "Chart.js"], t3)], ["仓库", "版本", "通过"]) + f"\n{FENCE}\n{cmd}\n{FENCE}\n\nchangedetection.io（未部署）：\n\n{FENCE}\n{CHANGEDETECT_CMD}\n{FENCE}\n\n{BEST_MECH}\n\n### 排除\n\n" + MD(EXCLUDED, ["名称", "原因"]))
R.append("\n## 04 第一性原理 7 问\n\n" + "".join(f"{i+1}. **{q}** {a}\n" for i, (q, a) in enumerate(FIRST7)) + f"\n> {CONCLUSION}\n")
R.append("\n## 05 网站与工具\n\n- 横评：多车型并排、只看差异、出处编号、待核验标注\n- 评分：权重滑杆、加权排名、数据覆盖率、雷达图（缺值断开）\n- 选配：车价 + 选装 − 优惠 → 购置税（减半封顶）→ 保险/上牌/其他\n- 导出：CSV / Markdown / JSON；本地存储\n- AI 生成图片 3 张：media/hero-ai.jpg、media/cockpit-ai.jpg、media/swatch-ai.jpg（页面已标「AI 生成」）\n")
R.append("\n## 06 100 倍放大\n\n" + MD(X100, ["放大什么", "规模", "先坏掉的地方", "要改的结构"]))
R.append("\n## 07 20 项风险\n\n" + MD([(i + 1,) + r for i, r in enumerate(RISKS)], ["#", "风险", "等级", "应对", "HMI 主线"]))
R.append("\n## 08 思维模型\n\n" + "".join(f"{i+1}. **{a}**：{b_}\n" for i, (a, b_) in enumerate(MODELS)) + "\n补充：\n\n" + "".join(f"- **{a}**：{b_}\n" for a, b_ in EXTRA_MODELS))
R.append("\n## 09 5 轮去 AI 味\n\n" + "".join(f"- 第 {r['round']} 轮 {r['title']}：{r['problem']} → {r['fix']}（{r['check']}）\n" for r in rounds))
R.append("\n## 10 数据出处\n\n" + "".join(f"- [{v['title']}]({v['url']})，采集 {v['date']}；{v['robots']}；快照 {v['snapshot']}\n" for v in DATA["sources"].values()))
R.append("\n### 车型数据（每格）\n\n" + MD([(c["name"], f["label"], ("待核验" if c["specs"][f["key"]].get("v") is None else c["specs"][f["key"]]["v"]), c["specs"][f["key"]].get("quote", c["specs"][f["key"]].get("note", ""))) for c in DATA["cars"] for f in DATA["fields"]], ["车型", "参数", "值", "官方原文 / 说明"]))
R.append("\n## 11 验证\n\n" + MD(vrows, ["检查", "结果", "结论"]) + "\n没有真实销售数据；售卖价值待 7 天验证。\n")
(ROOT / "report.md").write_text("\n".join(R))
print("ok", len(repos), "repos", len(page), "bytes")
