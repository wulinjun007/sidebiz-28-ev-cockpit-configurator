// t3c：Top3 chartjs/Chart.js —— 用真实数据画雷达图，缺值维度是否断开而不是画成 0
import { chromium } from "playwright-core"; import fs from "fs"; import { createRequire } from "module";
const C = createRequire(import.meta.url)("../lib/compare-core.js");
const data = JSON.parse(fs.readFileSync(new URL("../data/cars.json", import.meta.url)));
const d = C.dimScores(data.cars, data.fields);
const keys = Object.keys(d).filter(k => !d[k].skipped);
const ds = data.cars.map(c => ({ label: c.name, data: keys.map(k => d[k].scores[c.id] ?? null) }));
const lib = fs.readFileSync(new URL("./node_modules/chart.js/dist/chart.umd.js", import.meta.url), "utf8");
const html = '<html><body style="margin:0;background:#f6f1e7"><canvas id="c" width="640" height="520"></canvas><script>' + lib + '<\/script><script>new Chart(document.getElementById("c"),{type:"radar",data:{labels:' + JSON.stringify(keys.map(k => d[k].label)) + ',datasets:' + JSON.stringify(ds) + '},options:{animation:false,responsive:false,spanGaps:false,scales:{r:{min:0,max:10}}}});window.done=1<\/script></body></html>';
let exePath = process.env.CHROMIUM_PATH || "/usr/bin/google-chrome";
try {
  const cache = process.env.HOME + "/.cache/ms-playwright";
  const exe = fs.readdirSync(cache).find(x => x.startsWith("chromium-"));
  if (exe) exePath = cache + "/" + exe + "/chrome-linux64/chrome";
} catch (e) {}
const browser = await chromium.launch({ executablePath: exePath });
const page = await browser.newPage(); await page.setContent(html); await page.waitForFunction("window.done===1");
const info = await page.evaluate(() => { const c = document.getElementById("c"); const ch = Chart.getChart(c); const px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 0) ink++; return { ink, sets: ch.data.datasets.length, nullPoints: ch.data.datasets.map(s => s.data.filter(v => v === null).length) }; });
await page.screenshot({ path: new URL("./t3c_chartjs_radar.png", import.meta.url).pathname });
await browser.close();
const R = [
 { name: "Chart.js 渲染出图（非空画布）", pass: info.ink > 5000, got: info.ink },
 { name: "4 款车各一组数据", pass: info.sets === 4, got: info.sets },
 { name: "缺值保留为 null，不被当成 0", pass: info.nullPoints.some(n => n > 0), got: info.nullPoints },
 { name: "跨口径的续航维度被排除在雷达外", pass: !keys.includes("range"), got: keys }
];
const pass = R.filter(r => r.pass).length;
fs.writeFileSync(new URL("./t3c_chartjs_result.json", import.meta.url), JSON.stringify({ at: new Date().toISOString(), lib: "chart.js@" + JSON.parse(fs.readFileSync(new URL("./node_modules/chart.js/package.json", import.meta.url))).version, pass, total: R.length, results: R }, null, 1));
console.log("t3c chartjs:", pass + "/" + R.length); R.forEach(r => console.log(r.pass ? "ok" : "FAIL", r.name, JSON.stringify(r.got)));
