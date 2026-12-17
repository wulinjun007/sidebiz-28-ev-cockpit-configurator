/* 横评核心计算：纯函数，浏览器与 Node 共用。MIT */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CompareCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  function val(car, key) { var s = car.specs[key]; return s && s.v !== null && s.v !== undefined ? s.v : null; }
  // 每个可评分维度：在所选车型里做 min-max 归一到 0–10；缺值不计分，不当 0 分
  function dimScores(cars, fields) {
    var out = {};
    fields.forEach(function (f) {
      if (!f.better) return;
      var known = cars.filter(function (c) { return val(c, f.key) !== null; });
      var res = { key: f.key, label: f.label, scores: {}, skipped: null };
      if (f.cycleKey) {
        var cyc = {}; known.forEach(function (c) { cyc[c.specs[f.key].cycle || "?"] = 1; });
        if (Object.keys(cyc).length > 1) { res.skipped = "测试口径不同（" + Object.keys(cyc).join(" / ") + "），不跨口径打分"; out[f.key] = res; return; }
      }
      if (known.length < 2) { res.skipped = known.length ? "只有 1 款车有数据，无法比较" : "所选车型都待核验"; out[f.key] = res; return; }
      if (f.kind === "bool") {
        known.forEach(function (c) { res.scores[c.id] = val(c, f.key) ? 10 : 0; });
      } else {
        var vs = known.map(function (c) { return Number(val(c, f.key)); });
        var mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs);
        known.forEach(function (c) {
          var v = Number(val(c, f.key));
          var s = mx === mn ? 10 : (v - mn) / (mx - mn) * 10;
          if (f.better === "low") s = mx === mn ? 10 : 10 - s;
          res.scores[c.id] = Math.round(s * 10) / 10;
        });
      }
      out[f.key] = res;
    });
    return out;
  }
  // 加权总分：只在「有分的维度」上按权重归一；覆盖率 = 有分维度的权重占比
  function weighted(carId, dims, weights) {
    var sum = 0, wsum = 0, wall = 0;
    Object.keys(weights).forEach(function (k) {
      var w = Number(weights[k]) || 0; if (w <= 0 || !dims[k]) return;
      wall += w;
      var s = dims[k].scores[carId];
      if (s === undefined) return;
      sum += s * w; wsum += w;
    });
    return { score: wsum ? Math.round(sum / wsum * 10) / 10 : null, coverage: wall ? Math.round(wsum / wall * 100) : 0 };
  }
  // 落地价：购置税按 计税价 = 车价(含选装、减优惠) ÷ vatDivisor × 税率；新能源减半且减税额封顶
  function total(o) {
    var opts = (o.options || []).reduce(function (a, x) { return a + (Number(x.price) || 0); }, 0);
    var car = Math.max(0, (Number(o.base) || 0) + opts - (Number(o.discount) || 0));
    var taxBase = car / (Number(o.vatDivisor) || 1.13);
    var full = taxBase * (o.taxRate === undefined ? 0.1 : Number(o.taxRate));
    var reduction = o.nevHalf ? Math.min(full / 2, o.cap === undefined ? 15000 : Number(o.cap)) : 0;
    var tax = full - reduction;
    var fees = (Number(o.insurance) || 0) + (Number(o.plate) || 0) + (Number(o.other) || 0);
    var r = function (x) { return Math.round(x); };
    return { options: r(opts), car: r(car), taxBase: r(taxBase), fullTax: r(full), reduction: r(reduction), tax: r(tax), fees: r(fees), total: r(car + tax + fees) };
  }
  function csvCell(x) { var s = x === null || x === undefined ? "" : String(x); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function show(car, f) { var s = car.specs[f.key]; if (!s || s.v === null || s.v === undefined) return "待核验"; if (f.kind === "bool") return s.v ? "有" : "无"; var txt = f.unit === "元" && typeof s.v === "number" ? s.v.toLocaleString("en-US") : String(s.v); return txt + (f.unit && f.kind === "num" ? " " + f.unit : "") + (s.cycle ? "（" + s.cycle + "）" : ""); }
  function toCSV(cars, fields, sources) {
    var head = ["参数"].concat(cars.map(function (c) { return c.name; })).concat(["出处（逐车）"]);
    var rows = [head];
    fields.forEach(function (f) {
      rows.push([f.label].concat(cars.map(function (c) { return show(c, f); })).concat([cars.map(function (c) { var s = c.specs[f.key]; return c.name + ":" + (s && s.src ? sources[s.src].url + " @" + s.date : "待核验"); }).join(" | ")]));
    });
    return "\uFEFF" + rows.map(function (r) { return r.map(csvCell).join(","); }).join("\n");
  }
  function toMarkdown(cars, fields, extra) {
    var md = "| 参数 | " + cars.map(function (c) { return c.name; }).join(" | ") + " |\n|---|" + cars.map(function () { return "---"; }).join("|") + "|\n";
    fields.forEach(function (f) { md += "| " + f.label + " | " + cars.map(function (c) { return show(c, f).replace(/\|/g, "/"); }).join(" | ") + " |\n"; });
    return md + (extra || "");
  }
  return { val: val, dimScores: dimScores, weighted: weighted, total: total, toCSV: toCSV, toMarkdown: toMarkdown, show: show };
});
