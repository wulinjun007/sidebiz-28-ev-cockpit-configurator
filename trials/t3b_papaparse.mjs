// t3b：Top2 mholt/PapaParse —— 导出的 CSV 能被标准解析器原样读回（中文、引号、逗号）
import Papa from "papaparse"; import fs from "fs"; import { createRequire } from "module";
const C = createRequire(import.meta.url)("../lib/compare-core.js");
const data = JSON.parse(fs.readFileSync(new URL("../data/cars.json", import.meta.url)));
const csv = C.toCSV(data.cars, data.fields, data.sources);
fs.writeFileSync(new URL("./out-compare.csv", import.meta.url), csv);
const p = Papa.parse(csv.replace(/^\uFEFF/, ""), { skipEmptyLines: true });
const R = [];
R.push({ name: "无解析错误", pass: p.errors.length === 0, got: p.errors.slice(0, 3) });
R.push({ name: "16 行 × 6 列", pass: p.data.length === 16 && p.data.every(r => r.length === 6), got: [p.data.length, p.data[0].length] });
R.push({ name: "表头车型名原样", pass: p.data[0][1] === "小米 SU7（新一代）", got: p.data[0][1] });
const row = p.data.find(r => r[0] === "车机系统");
R.push({ name: "含逗号/括号的单元格原样读回", pass: row && row[4] === "Android Automotive OS（Polestar 界面）", got: row && row[4] });
const pr = p.data.find(r => r[0] === "官方起售价");
R.push({ name: "国际站价格保持待核验", pass: pr[3] === "待核验" && pr[4] === "待核验", got: pr.slice(1, 5) });
R.push({ name: "出处列含官方 URL 与采集日期", pass: pr[5].includes("https://www.xiaomiev.com/su7 @2026-12-17"), got: pr[5].slice(0, 80) });
const pass = R.filter(r => r.pass).length;
fs.writeFileSync(new URL("./t3b_papaparse_result.json", import.meta.url), JSON.stringify({ at: new Date().toISOString(), lib: "papaparse@" + JSON.parse(fs.readFileSync(new URL("./node_modules/papaparse/package.json", import.meta.url))).version, pass, total: R.length, results: R }, null, 1));
console.log("t3b papaparse:", pass + "/" + R.length); R.filter(r => !r.pass).forEach(r => console.log("FAIL", r.name, JSON.stringify(r.got)));
