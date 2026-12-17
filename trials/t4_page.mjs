// t4：新版页面交互 + axe + 390px（node trials/t4_page.mjs [baseURL]）
import { chromium } from "playwright-core";
import fs from "fs";
import http from "http";
import path from "path";

setTimeout(() => { console.error("t4 global timeout 200s"); process.exit(2); }, 200000).unref();

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
let base = process.argv[2], server;
if (!base) {
  const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json", ".md": "text/markdown; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png" };
  server = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split("?")[0]);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(r);
  }).listen(0);
  base = "http://127.0.0.1:" + server.address().port + "/";
}
const axeSrc = fs.readFileSync(path.join(ROOT, "trials/node_modules/axe-core/axe.min.js"), "utf8");
const linuxChrome = process.env.HOME + "/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome";
const exe = process.env.CHROMIUM_PATH || (fs.existsSync(linuxChrome) ? linuxChrome : undefined);
const browser = await chromium.launch(exe ? { executablePath: exe } : {});

const groups = []; let G;
const group = n => { G = { name: n, pass: 0, total: 0, fails: [] }; groups.push(G); };
const ok = (n, c, got) => { G.total++; if (c) G.pass++; else G.fails.push({ n, got }); };
const shots = path.join(ROOT, process.argv[2] ? "screenshots/live" : "screenshots");
fs.mkdirSync(shots, { recursive: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", e => errs.push(String(e)));
page.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
const goto = async p => { await p.goto(base, { waitUntil: "load" }); await p.waitForTimeout(450); };
await goto(page);
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "load" });
await page.waitForTimeout(450);

const setRange = (p, id, val) => p.evaluate(([id, val]) => { const el = document.getElementById(id); el.value = String(val); el.dispatchEvent(new Event("input", { bubbles: true })); }, [id, val]);
const pickBy = text => page.locator(".pick", { hasText: text });

group("t4a 横评表与官方原文");
ok("4 车全选：28 格待核验 + 32 格有值", (await page.locator("#spec td.pending-cell").count()) === 28 && (await page.locator("#spec .cell-val").count()) === 32, [await page.locator("#spec td.pending-cell").count(), await page.locator("#spec .cell-val").count()]);
await page.locator("#spec .src-btn").first().click();
await page.waitForTimeout(150);
const proof = await page.evaluate(() => ({ open: document.querySelector("#proofDialog").open, title: document.querySelector("#proofTitle").textContent, href: document.querySelector("#proofFoot a")?.href, quote: document.querySelector("#proofQuote").textContent }));
ok("点「原文」打开出处弹层，含原文与链接", proof.open && proof.quote.length > 4 && /^https?:\/\//.test(proof.href || ""), proof);
await page.locator("#proofClose").click();
ok("出处弹层可关闭", !(await page.evaluate(() => document.querySelector("#proofDialog").open)), null);

await pickBy("小米 SU7").click();
await pickBy("理想 L6").click();
ok("只剩 2 款车时表格 3 列", (await page.locator("#spec thead th").count()) === 3, await page.locator("#spec thead th").count());
ok("取消的车型卡片去掉选中样式", !(await page.locator(".pick.on", { hasText: "小米 SU7" }).count()), null);
await pickBy("Volvo EX30").click();
ok("不能少于 2 款：取消第 3 款被拦下并提示", (await page.locator('.pick input[value="ex30"]').isChecked()) && (await page.textContent("#pickMsg")).includes("至少"), await page.textContent("#pickMsg"));
const rowsAll = await page.locator("#spec tbody tr:not(.group-row)").count();
await page.locator('label[for="diffOnly"]').click();
const rowsDiff = await page.locator("#spec tbody tr:not(.group-row)").count();
const diffLabels = await page.locator("#spec tbody th[scope=row]").allTextContents();
ok("「只看差异」（EX30 vs Polestar 2）隐藏相同行，如两边都有 OTA", rowsDiff < rowsAll && rowsDiff > 0 && !diffLabels.some(t => t.includes("OTA")), [rowsAll, rowsDiff, diffLabels]);
await page.locator('label[for="diffOnly"]').click();
ok("EX30 + Polestar 2 同为 WLTP：续航参与计分", !(await page.textContent("#skipNote")).includes("续航（最高版本）"), await page.textContent("#skipNote"));
await pickBy("小米 SU7").click();
await pickBy("理想 L6").click();
ok("4 车混合 CLTC/WLTP：续航不计分并说明原因", (await page.textContent("#skipNote")).includes("口径"), await page.textContent("#skipNote"));
await page.getByRole("button", { name: "座舱智驾" }).click();
ok("分类筛选只显示对应分组", (await page.locator("#spec tbody tr:not(.group-row)").count()) === 7 && (await page.locator("#spec tr.group-row th").first().textContent()) === "座舱与智驾", await page.locator("#spec tbody tr:not(.group-row)").count());
await page.getByRole("button", { name: "全部", exact: true }).click();
await page.screenshot({ path: path.join(shots, "01-lab.png") });

group("t4b 权重与评分");
const before = await page.textContent("#scores");
await setRange(page, "w-price", 0);
await setRange(page, "w-accel", 5);
await page.waitForTimeout(200);
const after = await page.textContent("#scores");
ok("拖动权重后排名/分数变化", before !== after, [before.slice(0, 60), after.slice(0, 60)]);
ok("雷达图已画出", (await page.locator("#radar svg polyline, #radar svg polygon").count()) > 4, null);
ok("每款车显示数据覆盖率", (await page.locator("#scores .score-cov").count()) === 4, null);
await page.locator(".lab-score").screenshot({ path: path.join(shots, "02-weights.png") });

group("t4c 落地价计算");
await page.selectOption("#qCar", "su7");
ok("选 SU7 自动带入官方起售价 219900", (await page.inputValue("#qBase")) === "219900", await page.inputValue("#qBase"));
await page.locator("#qAdd").click();
await page.locator("#on-0").fill("家用充电桩");
await page.locator("#op-0").fill("10000");
await page.waitForTimeout(500);
ok("加 1 万选装：落地价 = 229900 + 购置税 10173 = ¥240,073", (await page.textContent("#qTotal")) === "240,073", await page.textContent("#qTotal"));
await page.locator("#qAdd").click();
await page.locator("#on-1").fill("延保");
await page.locator("#op-1").fill("5000");
await page.locator("#q-insurance").fill("6000");
await page.locator("#q-discount").fill("3000");
await page.waitForTimeout(500);
const exp = await page.evaluate(() => { const r = CompareCore.total({ base: 219900, options: [{ price: 10000 }, { price: 5000 }], discount: 3000, insurance: 6000, taxRate: .1, vatDivisor: 1.13, nevHalf: true, cap: 15000 }); return { total: r.total, text: r.total.toLocaleString("en-US") }; });
ok("多项选装 + 优惠 + 保险与核心函数一致", (await page.textContent("#qTotal")) === exp.text, [await page.textContent("#qTotal"), exp.text]);
await page.locator('label[for="qHalf"]').click();
await page.waitForTimeout(450);
const noHalf = await page.textContent("#qTotal");
await page.locator('label[for="qHalf"]').click();
await page.waitForTimeout(300);
ok("关掉减半后落地价变高", Number(noHalf.replace(/\D/g, "")) > exp.total, [noHalf, exp.total]);
await page.selectOption("#qCar", "ex30");
ok("国际站车型不预填价格，提示待核验", (await page.inputValue("#qBase")) === "" && (await page.textContent("#qHint")).includes("待核验"), await page.textContent("#qHint"));
ok("未填车价时给出提示", (await page.textContent("#qWarn")).includes("还没填"), await page.textContent("#qWarn"));
await page.selectOption("#qCar", "su7");
await page.waitForTimeout(300);
await page.locator(".quote-grid").screenshot({ path: path.join(shots, "03-quote.png") });

group("t4d 导出与本地保存");
const dl = async id => { const [d] = await Promise.all([page.waitForEvent("download"), page.click(id)]); const p = await d.path(); return { name: d.suggestedFilename(), text: fs.readFileSync(p, "utf8") }; };
const csv = await dl("#expCsv");
ok("CSV 导出含待核验与官方 URL", csv.text.includes("待核验") && csv.text.includes("https://www.lixiang.com/l6"), csv.name);
const md = await dl("#expMd");
ok("Markdown 导出含对比表、落地价和出处", md.text.includes("| 参数 |") && md.text.includes("估算落地价") && md.text.includes("## 出处"), md.name);
const js = await dl("#expJson");
const jo = JSON.parse(js.text);
ok("JSON 导出含权重和报价", jo.weights && jo.quote && jo.total && jo.total.total > 0, Object.keys(jo));
await page.reload({ waitUntil: "load" });
await page.waitForTimeout(500);
ok("刷新后权重与选装保留（localStorage）", (await page.inputValue("#w-accel")) === "5" && (await page.locator("#qOpts .opt-row").count()) === 2, [await page.inputValue("#w-accel"), await page.locator("#qOpts .opt-row").count()]);

group("t4e 页面结构与图片");
ok("最后一段是方法与计划", await page.evaluate(() => { const s = [...document.querySelectorAll("main > section")]; return s[s.length - 1].id === "method"; }), null);
const imgs = await page.evaluate(async () => {
  for (const i of document.images) { i.loading = "eager"; if (!i.complete) await new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); }); }
  const hero = document.querySelector(".tile-photo img");
  return { w: hero.naturalWidth, alt: hero.alt, cap: document.querySelector(".tile-photo .fine").textContent };
});
ok("座舱示意图能加载并标注 AI 生成", imgs.w > 0 && imgs.cap.includes("AI 生成"), imgs);
const rp = await ctx.newPage();
const rerrs = []; rp.on("pageerror", e => rerrs.push(String(e)));
await rp.goto(new URL("report.html", base).href, { waitUntil: "load" });
ok("完整报告页可打开，含 11 节与仓库表", (await rp.locator(".prose h2").count()) === 11 && (await rp.locator("#repos").count()) === 1 && rerrs.length === 0, [await rp.locator(".prose h2").count(), rerrs]);
await rp.close();
ok("无控制台错误", errs.length === 0, errs.slice(0, 3));

group("t4f axe 可访问性");
await page.addScriptTag({ content: axeSrc });
const ax = await page.evaluate(async () => (await axe.run(document, { resultTypes: ["violations"] })).violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, t: v.nodes[0]?.target })));
ok("axe 0 违规（桌面）", ax.length === 0, ax);
await page.screenshot({ path: path.join(shots, "04-full.png"), fullPage: true });

group("t4g 390px 宽度");
const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
const merrs = []; m.on("pageerror", e => merrs.push(String(e))); m.on("console", x => { if (x.type() === "error") merrs.push(x.text()); });
await goto(m);
const ov = await m.evaluate(() => ({ doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, heroTop: Math.round(document.querySelector(".hero .eyebrow").getBoundingClientRect().top), wide: [...document.querySelectorAll("main *")].filter(e => { const r = e.getBoundingClientRect(); return r.right > 391 && !e.closest(".table-scroll, .segmented"); }).slice(0, 5).map(e => e.tagName + "." + e.className) }));
ok("文档宽度不超过 390px，首屏不被导航遮挡", ov.doc <= 390 && ov.body <= 390 && ov.heroTop >= 70, ov);
ok("表格外的元素都没有越界（表格在容器内横向滚动）", ov.wide.length === 0, ov.wide);
await m.locator("#navToggle").click();
await m.waitForTimeout(200);
ok("移动端导航可展开", (await m.locator("#navToggle").getAttribute("aria-expanded")) === "true" && (await m.locator("#navLinks").isVisible()), null);
await m.locator("#navToggle").click();
await m.addScriptTag({ content: axeSrc });
const ax2 = await m.evaluate(async () => (await axe.run(document, { resultTypes: ["violations"] })).violations.map(v => ({ id: v.id, n: v.nodes.length, t: v.nodes[0]?.target })));
ok("axe 0 违规（390px）", ax2.length === 0, ax2);
ok("移动端无控制台错误", merrs.length === 0, merrs.slice(0, 3));
await m.screenshot({ path: path.join(shots, "05-mobile.png") });
await m.locator(".quote-grid").screenshot({ path: path.join(shots, "06-mobile-quote.png") });

await browser.close();
if (server) server.close();
const pass = groups.reduce((a, g) => a + g.pass, 0), total = groups.reduce((a, g) => a + g.total, 0);
const at = new Date();
const at_sh = new Date(at.getTime() + 8 * 3600e3).toISOString().slice(0, 16).replace("T", " ");
const out = { at: at.toISOString(), at_sh, base, axe: JSON.parse(fs.readFileSync(path.join(ROOT, "trials/node_modules/axe-core/package.json"))).version, pass, total, groups };
fs.writeFileSync(path.join(ROOT, process.argv[2] ? "trials/t4_live_result.json" : "trials/t4_result.json"), JSON.stringify(out, null, 1));
console.log("t4:", pass + "/" + total);
groups.forEach(g => { console.log(" ", g.name, g.pass + "/" + g.total); g.fails.forEach(f => console.log("   FAIL", f.n, JSON.stringify(f.got).slice(0, 500))); });
