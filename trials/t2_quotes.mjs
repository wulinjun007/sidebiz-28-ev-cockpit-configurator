// t2：每条官方原文摘录都能在当天保存的页面快照里找到（node trials/t2_quotes.mjs）
import fs from "fs";
const data = JSON.parse(fs.readFileSync(new URL("../data/cars.json", import.meta.url)));
const norm = s => s.replace(/\s+/g, "").replace(/[″"]/g, '"');
const R = [];
for (const c of data.cars) for (const f of data.fields) {
  const s = c.specs[f.key];
  if (!s || s.v === null) { R.push({ car: c.id, key: f.key, pass: s && s.status === "待核验" && s.v === null, type: "待核验" }); continue; }
  const snap = norm(fs.readFileSync(new URL("../" + data.sources[s.src].snapshot, import.meta.url), "utf8"));
  const parts = s.quote.split(/ … | — | \/ /).map(x => x.trim()).filter(Boolean);
  const miss = parts.filter(p => !snap.includes(norm(p)));
  R.push({ car: c.id, key: f.key, pass: miss.length === 0 && !!s.date && !!data.sources[s.src].url, parts: parts.length, miss });
}
const pass = R.filter(r => r.pass).length;
fs.writeFileSync(new URL("./t2_result.json", import.meta.url), JSON.stringify({ at: new Date().toISOString(), pass, total: R.length, quoted: R.filter(r => r.type !== "待核验").length, pending: R.filter(r => r.type === "待核验").length, results: R }, null, 1));
console.log("t2:", pass + "/" + R.length); R.filter(r => !r.pass).forEach(r => console.log("FAIL", JSON.stringify(r)));
