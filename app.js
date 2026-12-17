/* 方向 28 横评与选配计算器 —— 页面交互。数据：data/cars.js；计算：lib/compare-core.js */
(function () {
  "use strict";
  var DATA = window.CARS, C = window.CompareCore;
  var F = DATA.fields, S = DATA.sources;
  var LS = "sidebiz28.v1";
  var SCORABLE = F.filter(function (f) { return f.better; });
  var state = load() || {
    picked: DATA.cars.map(function (c) { return c.id; }),
    diffOnly: false,
    weights: { price: 3, center: 2, lidar: 2, speakers: 1, range: 2, accel: 1, buttons: 2, ota: 1 },
    quote: { car: "su7", base: 219900, options: [{ name: "选装（示例，请按官方填写）", price: 0 }], discount: 0, insurance: 0, plate: 0, other: 0, taxRate: 10, nevHalf: true }
  };
  function load() { try { return JSON.parse(localStorage.getItem(LS)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {} }
  function esc(s) { return String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function picked() { return DATA.cars.filter(function (c) { return state.picked.indexOf(c.id) >= 0; }); }
  function yuan(n) { return "¥" + Math.round(n).toLocaleString("zh-CN"); }
  var srcIndex = {}; Object.keys(S).forEach(function (k, i) { srcIndex[k] = i + 1; });

  function renderPicker() {
    $("pick").innerHTML = DATA.cars.map(function (c) {
      var on = state.picked.indexOf(c.id) >= 0;
      return '<label class="pick' + (on ? " on" : "") + '"><input type="checkbox" value="' + c.id + '"' + (on ? " checked" : "") + '><span class="pk-n">' + esc(c.name) + '</span><span class="pk-m">' + esc(c.energy + " · " + c.market) + "</span></label>";
    }).join("");
    Array.prototype.forEach.call($("pick").querySelectorAll("input"), function (el) {
      el.addEventListener("change", function () {
        var ids = Array.prototype.filter.call($("pick").querySelectorAll("input"), function (x) { return x.checked; }).map(function (x) { return x.value; });
        if (ids.length < 2) { el.checked = true; $("pickMsg").textContent = "至少保留 2 款车才能横评。"; return; }
        $("pickMsg").textContent = "";
        Array.prototype.forEach.call($("pick").querySelectorAll("label.pick"), function (l) { l.classList.toggle("on", l.querySelector("input").checked); });
        state.picked = ids; save(); renderAll();
      });
    });
  }
  function cell(c, f) {
    var s = c.specs[f.key];
    if (!s || s.v === null) return '<td class="pending"><span class="tag">待核验</span>' + (s && s.note && s.note !== "官方页未写明" ? '<span class="nt">' + esc(s.note) + "</span>" : "") + "</td>";
    var v = C.show(c, f);
    return '<td><span class="v">' + esc(v) + '</span><a class="src" href="#src-' + s.src + '" title="' + esc("原文：" + s.quote + "｜采集 " + s.date) + '">[' + srcIndex[s.src] + "]</a>" + (s.note ? '<span class="nt">' + esc(s.note) + "</span>" : "") + "</td>";
  }
  function renderTable() {
    var cars = picked();
    var rows = F.filter(function (f) {
      if (!state.diffOnly) return true;
      var vals = cars.map(function (c) { return C.show(c, f); });
      return vals.some(function (v) { return v !== vals[0]; });
    });
    var known = 0, all = 0;
    cars.forEach(function (c) { F.forEach(function (f) { all++; if (C.val(c, f.key) !== null) known++; }); });
    $("specCount").textContent = "已核验 " + known + " / " + all + " 格，其余留空待核验";
    $("spec").innerHTML = '<caption class="sr">车型参数并排对比，每格带官方出处编号</caption><thead><tr><th scope="col">参数</th>' + cars.map(function (c) { return '<th scope="col">' + esc(c.name) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (f) { return '<tr><th scope="row">' + esc(f.label) + "</th>" + cars.map(function (c) { return cell(c, f); }).join("") + "</tr>"; }).join("") + "</tbody>";
  }
  function renderWeights() {
    $("weights").innerHTML = SCORABLE.map(function (f) {
      var w = state.weights[f.key] || 0;
      return '<div class="wt"><label for="w-' + f.key + '">' + esc(f.label) + '</label><input type="range" min="0" max="5" step="1" id="w-' + f.key + '" value="' + w + '" aria-valuetext="权重 ' + w + '"><output for="w-' + f.key + '">' + w + "</output></div>";
    }).join("");
    SCORABLE.forEach(function (f) {
      var el = $("w-" + f.key);
      el.addEventListener("input", function () { state.weights[f.key] = Number(el.value); el.nextElementSibling.textContent = el.value; el.setAttribute("aria-valuetext", "权重 " + el.value); save(); renderScores(); });
    });
  }
  function renderScores() {
    var cars = picked(), dims = C.dimScores(cars, F);
    var res = cars.map(function (c) { var w = C.weighted(c.id, dims, state.weights); return { c: c, score: w.score, coverage: w.coverage }; });
    res.sort(function (a, b) { return (b.score === null ? -1 : b.score) - (a.score === null ? -1 : a.score); });
    $("scores").innerHTML = res.map(function (r, i) {
      var pct = r.score === null ? 0 : r.score * 10;
      return '<li><span class="rk">' + String(i + 1).padStart(2, "0") + '</span><span class="nm">' + esc(r.c.name) + '</span><span class="bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span><span class="sc">' + (r.score === null ? "—" : r.score.toFixed(1)) + '</span><span class="cv' + (r.coverage < 60 ? " low" : "") + '">数据覆盖 ' + r.coverage + "%</span></li>";
    }).join("");
    var skipped = Object.keys(dims).filter(function (k) { return dims[k].skipped && (state.weights[k] || 0) > 0; }).map(function (k) { return dims[k].label + "：" + dims[k].skipped; });
    $("skipNote").innerHTML = skipped.length ? "本次不计分的维度：" + skipped.map(esc).join("；") : "所有加权维度都参与了计分。";
    renderRadar(cars, dims);
  }
  var INK = ["#0b3b2e", "#7a5418", "#55606b", "#7a2e2a"];
  function renderRadar(cars, dims) {
    var keys = Object.keys(dims).filter(function (k) { return !dims[k].skipped; });
    var W = 360, cx = 180, cy = 176, R = 128, n = keys.length;
    if (n < 3) { $("radar").innerHTML = '<p class="nt">可比较的维度少于 3 个，雷达图不画。</p>'; return; }
    var pt = function (i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    var g = "";
    [0.25, 0.5, 0.75, 1].forEach(function (t) { g += '<polygon points="' + keys.map(function (_, i) { return pt(i, R * t).join(","); }).join(" ") + '" fill="none" stroke="#b9bdc2" stroke-width="' + (t === 1 ? 1.2 : 0.6) + '"/>'; });
    keys.forEach(function (k, i) { var p = pt(i, R), q = pt(i, R + 20); g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#c9ccd0" stroke-width=".6"/><text x="' + q[0] + '" y="' + (q[1] + 4) + '" text-anchor="middle" font-size="11" fill="#2b2f2c">' + esc(dims[k].label.replace(/（.*）/, "")) + "</text>"; });
    cars.forEach(function (c, ci) {
      var col = INK[ci % INK.length];
      var segs = [], cur = [];
      keys.forEach(function (k, i) { var s = dims[k].scores[c.id]; if (s === undefined) { if (cur.length) segs.push(cur); cur = []; } else cur.push(pt(i, R * s / 10)); });
      if (cur.length) segs.push(cur);
      var full = segs.length === 1 && segs[0].length === n;
      if (full) g += '<polygon points="' + segs[0].map(function (p) { return p.join(","); }).join(" ") + '" fill="' + col + '" fill-opacity=".08" stroke="' + col + '" stroke-width="1.6"/>';
      else segs.forEach(function (sg) { g += '<polyline points="' + sg.map(function (p) { return p.join(","); }).join(" ") + '" fill="none" stroke="' + col + '" stroke-width="1.6" stroke-dasharray="' + (sg.length === 1 ? "0" : "0") + '"/>'; });
      keys.forEach(function (k, i) { var s = dims[k].scores[c.id]; if (s !== undefined) { var p = pt(i, R * s / 10); g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="' + col + '"/>'; } });
    });
    var legend = cars.map(function (c, ci) { return '<span><i style="background:' + INK[ci % INK.length] + '"></i>' + esc(c.name) + "</span>"; }).join("");
    $("radar").innerHTML = '<svg viewBox="0 0 ' + W + ' 360" role="img" aria-label="所选车型在可比较维度上的雷达图，缺数据的维度不画点">' + g + '</svg><div class="legend">' + legend + '</div><p class="nt">缺数据的维度不画点、线条断开，不当作 0 分。</p>';
  }
  function renderQuote() {
    var q = state.quote;
    $("qCar").innerHTML = DATA.cars.map(function (c) { return '<option value="' + c.id + '"' + (c.id === q.car ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("");
    var car = DATA.cars.find(function (c) { return c.id === q.car; });
    var p = car.specs.price;
    $("qHint").innerHTML = p && p.v !== null ? "官方页写的是「" + esc(p.quote) + "」<a class=\"src\" href=\"#src-" + p.src + "\">[" + srcIndex[p.src] + "]</a>，采集 " + p.date + "。价格以官方为准。" : "这款车的官方人民币价格待核验，请按你拿到的官方报价填写。";
    $("qBase").value = q.base === null ? "" : q.base;
    ["discount", "insurance", "plate", "other"].forEach(function (k) { $("q-" + k).value = q[k]; });
    $("qRate").value = q.taxRate; $("qHalf").checked = !!q.nevHalf;
    $("qOpts").innerHTML = q.options.map(function (o, i) {
      return '<div class="opt"><label class="sr" for="on-' + i + '">选装名称 ' + (i + 1) + '</label><input id="on-' + i + '" data-i="' + i + '" data-k="name" value="' + esc(o.name) + '"><label class="sr" for="op-' + i + '">选装价格 ' + (i + 1) + '</label><input id="op-' + i + '" data-i="' + i + '" data-k="price" type="number" min="0" step="100" inputmode="numeric" value="' + esc(o.price) + '"><button type="button" class="ghost" data-del="' + i + '" aria-label="删除第 ' + (i + 1) + ' 项选装">删除</button></div>';
    }).join("");
    calc();
  }
  function calc() {
    var q = state.quote;
    var r = C.total({ base: q.base, options: q.options, discount: q.discount, insurance: q.insurance, plate: q.plate, other: q.other, taxRate: (Number(q.taxRate) || 0) / 100, vatDivisor: DATA.tax.vatDivisor, nevHalf: q.nevHalf, cap: DATA.tax.cap });
    state.lastTotal = r;
    var lines = [["车价（含选装、减优惠）", r.car], ["购置税计税价（÷1.13，推断）", r.taxBase], ["购置税全额", r.fullTax], ["新能源减半（封顶 1.5 万）", -r.reduction], ["应缴购置税", r.tax], ["保险 + 上牌 + 其他（你填写）", r.fees]];
    $("qOut").innerHTML = lines.map(function (l) { return "<tr><th scope=\"row\">" + l[0] + "</th><td>" + (l[1] < 0 ? "−" + yuan(-l[1]) : yuan(l[1])) + "</td></tr>"; }).join("") + '<tr class="sum"><th scope="row">估算落地价</th><td>' + yuan(r.total) + "</td></tr>";
    $("qWarn").textContent = !q.base ? "还没填车价，落地价为 0。" : "";
    save();
  }
  function bindQuote() {
    $("qCar").addEventListener("change", function () { var c = DATA.cars.find(function (x) { return x.id === $("qCar").value; }); state.quote.car = c.id; state.quote.base = c.specs.price.v; renderQuote(); });
    $("qBase").addEventListener("input", function () { state.quote.base = $("qBase").value === "" ? null : Number($("qBase").value); calc(); });
    ["discount", "insurance", "plate", "other"].forEach(function (k) { $("q-" + k).addEventListener("input", function () { state.quote[k] = Number($("q-" + k).value) || 0; calc(); }); });
    $("qRate").addEventListener("input", function () { state.quote.taxRate = Number($("qRate").value) || 0; calc(); });
    $("qHalf").addEventListener("change", function () { state.quote.nevHalf = $("qHalf").checked; calc(); });
    $("qOpts").addEventListener("input", function (e) { var t = e.target, i = Number(t.dataset.i); if (isNaN(i)) return; state.quote.options[i][t.dataset.k] = t.dataset.k === "price" ? Number(t.value) || 0 : t.value; calc(); });
    $("qOpts").addEventListener("click", function (e) { var d = e.target.dataset.del; if (d === undefined) return; state.quote.options.splice(Number(d), 1); renderQuote(); });
    $("qAdd").addEventListener("click", function () { state.quote.options.push({ name: "新选装", price: 0 }); renderQuote(); var ins = $("qOpts").querySelectorAll("input"); ins[ins.length - 2].focus(); });
  }
  function download(name, text, type) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    $("expMsg").textContent = "已导出 " + name + "（" + new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" }) + " 上海时间）";
  }
  function quoteMd() {
    var q = state.quote, r = state.lastTotal, car = DATA.cars.find(function (c) { return c.id === q.car; });
    return "\n\n## 落地价估算：" + car.name + "\n\n- 车价（含选装、减优惠）：" + yuan(r.car) + "\n- 应缴购置税：" + yuan(r.tax) + "（全额 " + yuan(r.fullTax) + "，新能源减半 " + yuan(r.reduction) + "）\n- 保险/上牌/其他：" + yuan(r.fees) + "\n- **估算落地价：" + yuan(r.total) + "**\n\n> 价格以官方为准；税率 " + q.taxRate + "% 为建议默认值；计税价按 ÷1.13 换算为推断。本表不构成购车建议。\n";
  }
  function bindExport() {
    $("expCsv").addEventListener("click", function () { download("ev-compare-28.csv", C.toCSV(picked(), F, S), "text/csv;charset=utf-8"); });
    $("expMd").addEventListener("click", function () {
      var src = "\n\n## 出处\n\n" + Object.keys(S).map(function (k) { return "[" + srcIndex[k] + "] " + S[k].title + " " + S[k].url + "（采集 " + S[k].date + "）"; }).join("\n");
      download("ev-compare-28.md", "# 横评对比（" + DATA.version + "）\n\n" + C.toMarkdown(picked(), F) + quoteMd() + src, "text/markdown;charset=utf-8");
    });
    $("expJson").addEventListener("click", function () { download("ev-compare-28.json", JSON.stringify({ exportedAt: new Date().toISOString(), dataVersion: DATA.version, picked: state.picked, weights: state.weights, quote: state.quote, total: state.lastTotal }, null, 2), "application/json"); });
    $("diffOnly").addEventListener("change", function () { state.diffOnly = $("diffOnly").checked; save(); renderTable(); });
    $("reset").addEventListener("click", function () { localStorage.removeItem(LS); location.reload(); });
  }
  function renderAll() { renderTable(); renderScores(); }
  renderPicker(); $("diffOnly").checked = !!state.diffOnly; renderWeights(); renderAll(); renderQuote(); bindQuote(); bindExport();
  window.__app28 = { state: state, calc: calc };
})();
