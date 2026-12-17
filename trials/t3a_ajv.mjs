// t3a：Top1 ajv-validator/ajv —— 用 JSON Schema 卡住「有值必须有出处，没出处必须写待核验」
import Ajv from "ajv"; import fs from "fs";
const schema = JSON.parse(fs.readFileSync(new URL("../data/cars.schema.json", import.meta.url)));
const data = JSON.parse(fs.readFileSync(new URL("../data/cars.json", import.meta.url)));
const ajv = new Ajv({ allErrors: true }); const v = ajv.compile(schema);
const R = [];
R.push({ name: "当前数据通过校验", pass: v(data), errors: v.errors });
const bad1 = structuredClone(data); bad1.cars[0].specs.accel = { v: 2.9, quote: "我猜的" };
R.push({ name: "编一个没有出处的加速值 → 被拒", pass: !v(bad1), errors: (v.errors || []).length });
const bad2 = structuredClone(data); bad2.cars[2].specs.price = { v: null, status: "大概 20 万" };
R.push({ name: "待核验写成猜测 → 被拒", pass: !v(bad2), errors: (v.errors || []).length });
const bad3 = structuredClone(data); bad3.cars[1].specs.chip.date = "昨天";
R.push({ name: "采集日期格式不对 → 被拒", pass: !v(bad3), errors: (v.errors || []).length });
const pass = R.filter(r => r.pass).length;
fs.writeFileSync(new URL("./t3a_ajv_result.json", import.meta.url), JSON.stringify({ at: new Date().toISOString(), lib: "ajv@" + JSON.parse(fs.readFileSync(new URL("./node_modules/ajv/package.json", import.meta.url))).version, pass, total: R.length, results: R }, null, 1));
console.log("t3a ajv:", pass + "/" + R.length);
