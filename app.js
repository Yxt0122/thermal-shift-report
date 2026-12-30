/* 温差 · 数据报告交互层 */
(function () {
  "use strict";
  const RD = window.REPORT_DATA;
  const C = window.CHART_COLORS;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  /* Reading order and figure numbers (report figures follow reading order) */
  const READING_ORDER = ["fig01", "fig05", "fig06", "fig07", "fig02", "fig03", "fig04", "fig08", "fig09", "fig10", "fig11", "fig14", "fig12", "fig13"];
  const chartById = {};
  RD.charts.forEach(c => chartById[c.id] = c);
  const seqMap = {};
  READING_ORDER.forEach((id, i) => seqMap[id] = String(i + 1).padStart(2, "0"));

  const CHAPTERS = [
    { id: "supply", order: ["fig01", "fig05", "fig06", "fig07"] },
    { id: "major", order: ["fig02", "fig03", "fig04"] },
    { id: "campus", order: ["fig08", "fig09", "fig10", "fig11", "fig14"] },
    { id: "city", order: ["fig12", "fig13"] }
  ];

  const HEIGHTS = {
    fig01: [440, 300], fig05: [320, 250], fig06: [400, 430], fig07: [360, 290],
    fig02: [460, 320], fig03: [360, 250], fig04: [560, 440],
    fig08: [260, 220], fig09: [260, 220], fig10: [360, 330], fig11: [490, 370], fig14: [420, 380],
    fig12: [320, 280], fig13: [380, 310]
  };

  const sourceById = {};
  RD.sources.forEach(s => sourceById[s.id] = s);

  function sourceLink(id) {
    const s = sourceById[id];
    if (!s) return "";
    return `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.id)} ${esc(s.org)}</a>`;
  }

  /* ---------------- Executive verdict ---------------- */
  function renderVerdicts() {
    const wrap = $("#verdictList");
    wrap.innerHTML = RD.verdicts.map((v, i) => `
      <article class="verdict-item reveal" style="transition-delay:${Math.min(i * 60, 240)}ms">
        <div class="v-no">${esc(v.no)}</div>
        <h3 class="v-lead">${esc(v.lead)}</h3>
        <p class="v-body">${esc(v.body)}</p>
        <div class="v-stat"><strong>${esc(v.stat)}</strong><span>${esc(v.statLabel)}</span></div>
      </article>
    `).join("");
  }

  /* ---------------- Data table builders ---------------- */
  const tableBuilders = {
    fig01: (d) => ({
      head: ["届别", "毕业生规模（万人）", "同比增量（万人）"],
      rows: d.years.map((y, i) => [y, fmt(d.graduates[i]), d.increments[i] == null ? "不适用" : "+" + d.increments[i]])
    }),
    fig02: (d) => ({
      head: ["届别", "计算机类（元/月）", "工学门类平均（元/月）", "差值（计算机 − 工学）"],
      rows: d.years.map((y, i) => { const diff = d.computer[i] - d.engineering[i]; return [y, fmt(d.computer[i]), fmt(d.engineering[i]), (diff >= 0 ? "+" : "") + diff]; })
    }),
    fig03: (d) => ({ head: ["群体", "工作与专业相关度（%）"], rows: d.categories.map((c, i) => [c, d.values[i]]) }),
    fig04: (d) => ({
      head: ["专业 / 基准", "毕业半年后平均月收入（元）", "类别"],
      rows: d.rows.slice().reverse().map(r => [r.name, fmt(r.value), r.kind === "cs-top" ? "高薪 TOP10（计算机类）" : r.kind === "cs" ? "计算机类整体" : r.kind === "base" ? "本科平均" : "高薪 TOP10"])
    }),
    fig05: (d) => ({
      head: ["单位类型", "行业", "年平均工资（元）", "名义增速（%）"],
      rows: [
        [d.groups[0], "信息传输、软件和信息技术服务业", fmt(d.it[0]), "+" + d.growthIt[0]],
        [d.groups[0], "全国平均", fmt(d.all[0]), "+" + d.growthAll[0]],
        [d.groups[1], "信息传输、软件和信息技术服务业", fmt(d.it[1]), "+" + d.growthIt[1]],
        [d.groups[1], "全国平均", fmt(d.all[1]), "+" + d.growthAll[1]]
      ]
    }),
    fig06: (d) => ({
      head: ["收入类别", "收入（亿元）", "同比增速（%）", "占全行业（%）"],
      rows: d.items.map(i => [i.name, fmt(i.value), "+" + i.growth, i.share]).concat([["合计", fmt(d.total), "+" + d.totalGrowth, "100.0"]])
    }),
    fig07: (d) => ({
      head: ["区域 / 省份", "软件业务收入同比增速（%）"],
      rows: d.rows.map(r => [r.name, "+" + r.value]).concat(d.topProvinces.map(p => [p.name + "（前五省份）", "+" + p.growth]))
    }),
    fig08: (d) => ({ head: ["口径", "新发校招岗位同比增速（%）"], rows: d.categories.map((c, i) => [c, "+" + d.values[i]]) }),
    fig09: (d) => ({ head: ["时间", "新发校招岗位 AI 渗透率（%）"], rows: d.categories.map((c, i) => [c, d.values[i]]) }),
    fig10: (d) => ({ head: ["应届岗位", "招聘职位数同比（%）", "平均招聘月薪（元/月）"], rows: d.rows.map(r => [r.name, "+" + r.growth, r.salary ? fmt(r.salary) : "未披露"]) }),
    fig11: (d) => ({ head: ["岗位", "招聘职位数同比（%）", "平均招聘月薪（元/月）"], rows: d.points.map(p => [p.name, "+" + p.growth, fmt(p.salary)]) }),
    fig12: (d) => ({ head: ["城市", "新一代信息技术职位数占比（%）"], rows: d.rows.map(r => [r.name, r.value]) }),
    fig13: (d) => ({ head: ["城市层级", "2021 届（%）", "2025 届（%）", "2025 届平均月收入（元）"], rows: d.tiers.map((t, i) => [t, d.y2021[i], d.y2025[i], d.salary2025[t] ? fmt(d.salary2025[t]) : "未披露"]) }),
    fig14: (d) => ({ head: ["AI 核心岗位", "招聘职位数同比（%）", "平均招聘月薪（元/月）"], rows: d.rows.map(r => [r.name, "+" + r.growth, fmt(r.salary)]) })
  };

  function tableHTML(id, d) {
    const t = tableBuilders[id](d);
    return `<table><thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(row => `<tr>${row.map((cell, i) => `<td class="${i > 0 ? "num" : ""}">${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }

  /* ---------------- Chart cards ---------------- */
  function chartCardHTML(c, opts) {
    const [h, hm] = HEIGHTS[c.id] || [440, 320];
    const compact = opts && opts.compact;
    return `
      <article class="chart-card reveal" id="chart-${c.id}" data-chart="${c.id}">
        <header class="chart-head">
          <div class="chart-heading">
            <div class="chart-kicker"><span class="fig-no">FIG. ${seqMap[c.id]}</span><span class="chapter-chip">${esc(c.chapterName)}</span></div>
            <h3>${esc(c.title)}</h3>
            <p class="chart-sub">${esc(c.subtitle)}</p>
          </div>
          <div class="chart-takeaway"><small>TAKEAWAY</small><span>${esc(c.takeaway)}</span></div>
        </header>
        <div class="chart-canvas-wrap">
          <div class="chart-canvas" id="echart-${c.id}" style="--h:${compact ? 260 : h}px;--hm:${compact ? 220 : hm}px;" role="img" aria-label="${esc(c.title)}"></div>
        </div>
        <div class="chart-tools">
          <button class="data-toggle" type="button" data-table-for="${c.id}" aria-expanded="false" aria-controls="data-${c.id}">查看数据表</button>
          <span class="tool-hint">悬浮 / 点击查看数值${c.id === "fig01" || c.id === "fig02" || c.id === "fig04" || c.id === "fig05" || c.id === "fig06" || c.id === "fig07" || c.id === "fig11" ? " · 图例可筛选系列" : ""}</span>
        </div>
        <div class="chart-data" id="data-${c.id}" hidden>${tableHTML(c.id, c.data)}</div>
        <footer class="chart-foot">
          <div class="chart-note"><span class="note-label">读图</span><p>${esc(c.insight)}</p></div>
          <div class="chart-source">
            <span class="src-line"><span class="src-prefix">数据来源：</span>${c.sourceIds.map(sourceLink).join(" · ")}</span>
            <span class="src-note">${esc(c.dataNote)}</span>
          </div>
        </footer>
      </article>`;
  }

  function renderCharts() {
    CHAPTERS.forEach(ch => {
      const host = document.getElementById("charts-" + ch.id);
      if (!host) return;
      if (ch.id === "campus") {
        const pair = ch.order.slice(0, 2).map(id => chartById[id]);
        const rest = ch.order.slice(2).map(id => chartById[id]);
        host.innerHTML = `<div class="chart-pair">${pair.map(c => chartCardHTML(c, { compact: true })).join("")}</div>` + rest.map(c => chartCardHTML(c)).join("");
      } else {
        host.innerHTML = ch.order.map(id => chartCardHTML(chartById[id])).join("");
      }
    });
  }

  /* ---------------- Mobile chart tuning ---------------- */
  function stripDataLabels(series) {
    if (!series.data) return;
    series.data = series.data.map(v => (v && typeof v === "object" && !Array.isArray(v)) ? Object.assign({}, v, { label: { show: false } }) : v);
  }

  function applyMobileTuning(id, option) {
    const G = (o) => Object.assign({}, option.grid || {}, { containLabel: true }, o || {});
    const g = option.graphic;
    const smallGraphic = (keepTest) => {
      if (!Array.isArray(g)) return;
      option.graphic = keepTest ? g.filter(x => keepTest(x.style && x.style.text || "")) : [];
      option.graphic.forEach(x => { x.style.fontSize = 10; if (x.right != null) x.right = 2; if (x.top != null) x.top = 2; if (x.left != null) x.left = 4; if (x.bottom != null) x.bottom = 2; });
    };
    if (id === "fig01") {
      option.grid = G({ left: 4, right: 8, top: 56, bottom: 26 });
      option.xAxis.axisLabel.fontSize = 10;
      option.yAxis.max = 1500; option.yAxis.interval = 500; option.yAxis.name = ""; option.yAxis.axisLabel.fontSize = 10;
      option.series[0].barWidth = "54%"; option.series[0].label.fontSize = 11.5;
      smallGraphic(t => !/教育部/.test(t));
    } else if (id === "fig02") {
      option.grid = G({ left: 4, right: 14, top: 46, bottom: 28 });
      option.xAxis.axisLabel.fontSize = 10;
      option.yAxis.max = 7200; option.yAxis.interval = 400; option.yAxis.name = ""; option.yAxis.axisLabel.fontSize = 10;
      option.legend.top = 2; option.legend.right = 4; option.legend.itemGap = 12; option.legend.textStyle.fontSize = 10.5; option.legend.itemWidth = 12; option.legend.itemHeight = 6;
      option.series.forEach(s => { s.label = { show: false }; stripDataLabels(s); if (s.lineStyle) s.lineStyle.width = Math.min(s.lineStyle.width, 3); });
    } else if (id === "fig03") {
      option.series.forEach((sr, i) => {
        sr.radius = "42%";
        sr.progress.width = 7; sr.axisLine.lineStyle.width = 7;
        sr.detail.fontSize = 21; sr.detail.offsetCenter = [0, "4%"];
        sr.title.fontSize = 8.6; sr.title.lineHeight = 11; sr.title.offsetCenter = [0, "52%"];
        sr.data[0].name = sr.data[0].name.replace(/^(2021届|2025届) /, "$1\n");
      });
      option.graphic = [];
    } else if (id === "fig04") {
      option.grid = G({ left: 2, right: 30, top: 42, bottom: 8 });
      option.legend.top = 0; option.legend.right = 0; option.legend.itemGap = 9; option.legend.textStyle.fontSize = 9; option.legend.itemWidth = 10; option.legend.itemHeight = 6;
      option.xAxis.axisLabel.show = false; option.xAxis.splitLine.show = false; option.xAxis.axisLine.show = false;
      option.yAxis.axisLabel.fontSize = 9.5; option.yAxis.axisLabel.width = 94; option.yAxis.axisLabel.overflow = "truncate";
      option.series.forEach(s => { s.barWidth = 12; s.label.fontSize = 9.5; });
    } else if (id === "fig05") {
      option.grid = G({ left: 2, right: 44, top: 40, bottom: 22 });
      option.legend.top = 0; option.legend.right = 0; option.legend.textStyle.fontSize = 9.5; option.legend.itemGap = 10; option.legend.itemWidth = 10; option.legend.itemHeight = 6;
      option.xAxis.max = 280000; option.xAxis.interval = 140000; option.xAxis.axisLabel.fontSize = 9.5;
      option.yAxis.axisLabel.fontSize = 10.5;
      option.series.forEach(s => { s.barWidth = 14; s.label.fontSize = 10.5; });
    } else if (id === "fig06") {
      option.title.left = "50%"; option.title.top = "29%";
      option.title.textStyle.fontSize = 16.5; option.title.subtextStyle.fontSize = 9.5; option.title.subtextStyle.lineHeight = 14; option.title.itemGap = 2;
      option.series[0].center = ["50%", "36%"]; option.series[0].radius = ["30%", "55%"];
      option.series[0].label.show = false; option.series[0].labelLine.show = false;
      option.legend.orient = "horizontal"; option.legend.left = "center"; option.legend.right = "auto"; option.legend.top = "auto"; option.legend.bottom = 2;
      option.legend.itemWidth = 8; option.legend.itemHeight = 8; option.legend.itemGap = 10; option.legend.textStyle.fontSize = 9.3;
      option.legend.formatter = name => name;
      option.graphic = [];
    } else if (id === "fig07") {
      option.grid = G({ left: 2, right: 4, top: 42, bottom: 36 });
      option.xAxis.axisLabel.fontSize = 9.5; option.xAxis.axisLabel.rotate = 28; option.xAxis.axisLabel.interval = 0; option.xAxis.axisLabel.margin = 6;
      option.yAxis.max = 18; option.yAxis.interval = 6; option.yAxis.axisLabel.fontSize = 9.5;
      option.series[0].barWidth = "54%"; option.series[0].label.fontSize = 10;
      option.graphic = [];
    } else if (id === "fig08") {
      option.grid = G({ left: 4, right: 34, top: 38, bottom: 22 });
      option.xAxis.max = 55; option.xAxis.interval = 25; option.xAxis.axisLabel.fontSize = 9.5;
      option.yAxis.axisLabel.fontSize = 10;
      option.series[0].barWidth = 18; option.series[0].label.fontSize = 12.5;
      smallGraphic();
    } else if (id === "fig09") {
      option.grid = G({ left: 4, right: 36, top: 38, bottom: 22 });
      option.xAxis.max = 45; option.xAxis.interval = 15; option.xAxis.axisLabel.fontSize = 9.5;
      option.yAxis.axisLabel.fontSize = 10;
      option.series[0].barWidth = 18; option.series[0].label.fontSize = 12.5;
      smallGraphic();
    } else if (id === "fig10") {
      option.grid = G({ left: 2, right: 34, top: 34, bottom: 20 });
      option.xAxis.max = 70; option.xAxis.interval = 35; option.xAxis.axisLabel.fontSize = 9.5;
      option.yAxis.axisLabel.fontSize = 10;
      option.series[0].barWidth = 16; option.series[0].label.fontSize = 10.5;
      option.series[0].label.formatter = p => "+" + p.value + "%";
      smallGraphic();
    } else if (id === "fig11") {
      option.grid = G({ left: 4, right: 12, top: 40, bottom: 34 });
      option.xAxis.max = 125; option.xAxis.interval = 25; option.xAxis.axisLabel.fontSize = 9; option.xAxis.nameGap = 24; option.xAxis.nameTextStyle.fontSize = 9.5;
      option.yAxis.min = 14000; option.yAxis.max = 28000; option.yAxis.interval = 3500; option.yAxis.name = ""; option.yAxis.axisLabel.fontSize = 9;
      option.series[0].data.forEach(d => {
        d.label = { show: d.group === "ai", position: d.labelPos, formatter: d.name, fontFamily: "'Noto Sans SC','Microsoft YaHei',sans-serif", fontSize: 9, fontWeight: 600, color: C.ink, distance: 4 };
        d.symbolSize = 12 + (d.value[1] - 14000) / 3500 * 2;
      });
      option.series[0].markLine.label.show = false;
      smallGraphic();
    } else if (id === "fig12") {
      option.grid = G({ left: 2, right: 38, top: 40, bottom: 20 });
      option.xAxis.max = 10.5; option.xAxis.interval = 5; option.xAxis.axisLabel.fontSize = 9.5;
      option.yAxis.axisLabel.fontSize = 10.5;
      option.series[0].barWidth = 18; option.series[0].label.fontSize = 12.5;
      smallGraphic();
    } else if (id === "fig13") {
      option.grid = G({ left: 2, right: 4, top: 44, bottom: 34 });
      option.legend.top = 0; option.legend.right = 0; option.legend.textStyle.fontSize = 9.5; option.legend.itemGap = 10; option.legend.itemWidth = 10; option.legend.itemHeight = 6;
      option.xAxis.axisLabel.fontSize = 10.5;
      option.yAxis.max = 70; option.yAxis.interval = 20; option.yAxis.axisLabel.fontSize = 9.5;
      option.series.forEach(s => { s.barWidth = 16; s.label.fontSize = 10; });
      option.graphic = [];
    } else if (id === "fig14") {
      option.series[0].left = 6; option.series[0].right = 6; option.series[0].top = 8; option.series[0].bottom = 8;
      option.series[0].label.rich.name.fontSize = 11.5; option.series[0].label.rich.name.lineHeight = 18;
      option.series[0].label.rich.salary.fontSize = 16; option.series[0].label.rich.salary.lineHeight = 21;
      option.series[0].label.rich.growth.fontSize = 10; option.series[0].label.rich.growth.lineHeight = 14;
      option.series[0].label.formatter = function (p) {
        if (p.value < 8000) {
          return `{small|${p.name.replace(" / ", "/")}　月薪 ¥${fmt(p.value)} · 需求 +${p.data.growth}%}`;
        }
        return `{name|${p.name.replace(" / ", "/")}}\n{salary|月薪 ¥${fmt(p.value)}}\n{growth|需求 +${p.data.growth}%}`;
      };
    }
  }

  /* ---------------- ECharts ---------------- */
  const instances = {};
  const pending = new Set();

  function initChart(id) {
    if (instances[id]) return;
    const item = chartById[id];
    const el = document.getElementById("echart-" + id);
    if (!el || !window.echarts || !window.CHART_BUILDERS[id]) return;
    const chart = echarts.init(el, null, { renderer: "canvas" });
    let narrow = el.clientWidth < 620;
    const option = window.CHART_BUILDERS[id](item.data, false);
    if (narrow) applyMobileTuning(id, option);
    chart.setOption(option);
    instances[id] = chart;
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => {
        const now = el.clientWidth < 620;
        if (now !== narrow) {
          narrow = now;
          const next = window.CHART_BUILDERS[id](item.data, false);
          if (now) applyMobileTuning(id, next);
          chart.setOption(next, true);
        }
        chart.resize();
      });
      ro.observe(el);
    }
  }

  function setupLazyCharts() {
    $$(".chart-canvas").forEach(el => pending.add(el.id.replace("echart-", "")));
    if (!("IntersectionObserver" in window)) { pending.forEach(initChart); pending.clear(); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const id = en.target.id.replace("echart-", "");
          initChart(id);
          pending.delete(id);
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "480px 0px" });
    $$(".chart-canvas").forEach(el => io.observe(el));
  }

  /* ---------------- Hero sparkline ---------------- */
  function initHeroSpark() {
    const el = $("#heroSpark");
    const d = chartById.fig02.data;
    if (!el || !window.echarts) return;
    const chart = echarts.init(el, null, { renderer: "canvas" });
    chart.setOption({
      animationDuration: 900,
      grid: { left: 2, right: 8, top: 10, bottom: 4 },
      tooltip: {
        trigger: "axis", confine: true, backgroundColor: "rgba(19,32,31,.94)", borderWidth: 0, padding: [8, 10],
        textStyle: { color: "#F7F4ED", fontFamily: "Noto Sans SC, Microsoft YaHei, sans-serif", fontSize: 11 },
        formatter: ps => `<b>${ps[0].axisValue}</b><br/>` + ps.map(p => `${p.marker}${p.seriesName}：${fmt(p.value)} 元`).join("<br/>")
      },
      xAxis: { type: "category", data: d.years, boundaryGap: false, show: false },
      yAxis: { type: "value", min: 6200, max: 7150, show: false },
      series: [
        { name: "计算机类", type: "line", data: d.computer, symbol: "none", smooth: false, lineStyle: { color: C.hot, width: 2.6 }, areaStyle: { color: "rgba(230,88,44,.08)" }, emphasis: { disabled: true } },
        { name: "工学门类", type: "line", data: d.engineering.map((v, i) => i === d.engineering.length - 1 ? { value: v } : v), symbol: "circle", symbolSize: 5, showSymbol: false, lineStyle: { color: C.teal, width: 2.4 }, itemStyle: { color: C.teal }, emphasis: { focus: "series" } }
      ]
    });
    if ("ResizeObserver" in window) new ResizeObserver(() => chart.resize()).observe(el);
  }

  /* ---------------- Data table toggles ---------------- */
  function setupTableToggles() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".data-toggle");
      if (!btn) return;
      const id = btn.getAttribute("data-table-for");
      const box = document.getElementById("data-" + id);
      const open = !box.classList.contains("is-open");
      box.classList.toggle("is-open", open);
      box.hidden = !open;
      btn.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "收起数据表" : "查看数据表";
    });
  }

  /* ---------------- Paths tabs ---------------- */
  function renderPath(key) {
    const p = RD.paths[key];
    const panel = $("#pathPanel");
    if (!p || !panel) return;
    panel.innerHTML = `
      <h3>${esc(p.title)}</h3>
      <p class="path-fit"><strong>适合谁：</strong>${esc(p.fit)}</p>
      <p class="path-sub">ACTION LIST / 行动清单</p>
      <ol class="path-moves">${p.moves.map(m => `<li><span>${esc(m)}</span></li>`).join("")}</ol>
      <div class="path-risk"><strong>风险提示</strong>${esc(p.risk)}</div>
    `;
    $$(".path-tab").forEach(tab => {
      const active = tab.getAttribute("data-path") === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
  }

  function setupPaths() {
    $$(".path-tab").forEach(tab => {
      tab.addEventListener("click", () => renderPath(tab.getAttribute("data-path")));
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          const tabs = $$(".path-tab");
          const idx = tabs.indexOf(tab);
          const dir = (e.key === "ArrowDown" || e.key === "ArrowRight") ? 1 : -1;
          const next = tabs[(idx + dir + tabs.length) % tabs.length];
          next.focus(); next.click();
        }
      });
    });
    renderPath("job");
  }

  /* ---------------- Sources ---------------- */
  function renderSources() {
    const host = $("#sourceList");
    host.innerHTML = RD.sources.map(s => `
      <article class="source-item reveal">
        <div class="source-id">${esc(s.id)}</div>
        <div>
          <div class="source-org">${esc(s.org)} · ${esc(s.date)}</div>
          <h4><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></h4>
          <p>${esc(s.note)}</p>
          <a class="source-go" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">查看原文 ↗</a>
        </div>
      </article>
    `).join("");
  }

  /* ---------------- Header / nav / progress ---------------- */
  function setupNav() {
    const toggle = $("#menuToggle"), links = $("#navLinks");
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", (e) => {
      if (e.target.tagName === "A") { links.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("click", (e) => {
      if (!links.contains(e.target) && !toggle.contains(e.target)) { links.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
    });

    const navLinks = $$(".nav-links a");
    const sections = ["verdict", "supply", "major", "campus", "city", "paths", "sources"].map(id => document.getElementById(id)).filter(Boolean);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            const id = en.target.id;
            navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
          }
        });
      }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
      sections.forEach(s => io.observe(s));
    }
  }

  function setupScrollProgress() {
    const bar = $("#scrollBar");
    let ticking = false;
    function update() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
      ticking = false;
    }
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  function setupReveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach(el => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    els.forEach(el => io.observe(el));
  }

  /* ---------------- boot ---------------- */
  document.addEventListener("DOMContentLoaded", function () {
    renderVerdicts();
    renderCharts();
    renderSources();
    setupPaths();
    setupTableToggles();
    setupLazyCharts();
    setupNav();
    setupScrollProgress();
    setupReveal();
    initHeroSpark();
    // make reveal items already in view visible promptly
    requestAnimationFrame(() => {
      $$(".reveal").forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight * 1.05) el.classList.add("is-visible"); });
    });
  });
})();
