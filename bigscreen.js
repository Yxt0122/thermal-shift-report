/* 温差 · 可视化大屏 · 1920×1080 深色展示版
 * 数据来自 REPORT_DATA（data/data.js），与长报告同源。
 */
(function () {
  "use strict";
  const RD = window.REPORT_DATA;
  const byId = {};
  RD.charts.forEach(c => { byId[c.id] = c; });

  const HOT = "#FF6B3D";
  const TEAL = "#2FD3B6";
  const GOLD = "#EEB24A";
  const SLATE = "#7C9C96";
  const SLATE_DARK = "#4E726B";
  const TEXT = "#EAF2EE";
  const MUTED = "#86A198";
  const DIM = "#5E7B72";
  const GRID = "rgba(140,190,175,0.10)";
  const AXIS = "rgba(140,190,175,0.35)";
  const FF = "'Noto Sans SC','Microsoft YaHei','PingFang SC',sans-serif";
  const NUM = "'Bahnschrift','DIN Alternate','Noto Sans SC','Microsoft YaHei',sans-serif";
  const fmt = n => Number(n).toLocaleString("en-US");

  const tooltipBase = {
    confine: true,
    backgroundColor: "rgba(8,20,17,0.96)",
    borderColor: "rgba(47,211,182,0.45)",
    borderWidth: 1,
    padding: [10, 13],
    textStyle: { color: "#EAF2EE", fontFamily: FF, fontSize: 12.5 },
    extraCssText: "border-radius:4px;box-shadow:0 10px 28px rgba(0,0,0,.45);line-height:1.7;"
  };

  function axisLabel(color, size) {
    return { color: color || MUTED, fontFamily: NUM, fontSize: size || 11.5 };
  }
  function catAxis(data, extra) {
    return Object.assign({
      type: "category", data: data, axisTick: { show: false },
      axisLine: { lineStyle: { color: AXIS } },
      axisLabel: axisLabel(MUTED, 12)
    }, extra || {});
  }
  function valAxis(extra) {
    return Object.assign({
      type: "value", axisLine: { show: false }, axisTick: { show: false },
      axisLabel: axisLabel(DIM, 11),
      splitLine: { lineStyle: { color: GRID, type: "dashed" } }
    }, extra || {});
  }

  const charts = {};
  function mount(id, option) {
    const el = document.getElementById(id);
    if (!el) return;
    const chart = echarts.init(el, null, { renderer: "canvas" });
    chart.setOption(option);
    charts[id] = chart;
  }

  /* ---------------- 图表 1：毕业生规模 ---------------- */
  function optGraduates() {
    const d = byId.fig01.data;
    const last = d.graduates.length - 1;
    return {
      animationDuration: 1100,
      grid: { left: 8, right: 16, top: 34, bottom: 6, containLabel: true },
      tooltip: Object.assign({}, tooltipBase, {
        trigger: "axis",
        axisPointer: { type: "shadow", shadowStyle: { color: "rgba(47,211,182,0.06)" } },
        formatter: p => {
          const i = p[0].dataIndex;
          return `<b>${d.years[i]} 届</b><br/>毕业生规模：<b style="color:${HOT}">${fmt(d.graduates[i])} 万人</b>` + (d.increments[i] != null ? `<br/>同比增量：+${d.increments[i]} 万人` : "");
        }
      }),
      xAxis: catAxis(d.years.map(y => y === "2027E" ? "2027E*" : y), {
        axisLabel: axisLabel(MUTED, 12), axisLine: { lineStyle: { color: AXIS } }
      }),
      yAxis: valAxis({ min: 0, max: 1500, interval: 300, axisLabel: axisLabel(DIM, 11) }),
      series: [{
        type: "bar", barWidth: "40%",
        data: d.graduates.map((v, i) => ({
          value: v,
          itemStyle: {
            borderRadius: [3, 3, 0, 0],
            color: i === last
              ? new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "#FF9A73" }, { offset: 1, color: "#D24D21" }])
              : new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "#3BE3C4" }, { offset: 1, color: "#0F7F6E" }])
          }
        })),
        label: {
          show: true, position: "top", fontFamily: NUM, fontSize: 14, fontWeight: 700,
          color: p => p.dataIndex === last ? "#FFB295" : "#E4F1EC",
          formatter: p => fmt(p.value)
        },
        emphasis: { itemStyle: { shadowBlur: 18, shadowColor: "rgba(255,107,61,.45)" } }
      }]
    };
  }

  /* ---------------- 图表 2：专业对口度（仪表盘） ---------------- */
  function optGauge() {
    const d = byId.fig03.data;
    const colors = [TEAL, HOT, "#93AFA7"];
    const centers = [["17%", "54%"], ["50%", "54%"], ["83%", "54%"]];
    return {
      animationDuration: 1000,
      tooltip: Object.assign({}, tooltipBase, {
        trigger: "item",
        formatter: p => `<b>${p.name}</b><br/>工作与专业相关度：<b style="color:${HOT}">${p.value}%</b>`
      }),
      series: d.values.map((v, i) => ({
        type: "gauge", center: centers[i], radius: "40%",
        startAngle: 210, endAngle: -30, min: 0, max: 100, splitNumber: 5,
        progress: { show: true, width: 8, roundCap: true, itemStyle: { color: colors[i], shadowBlur: i === 1 ? 12 : 0, shadowColor: "rgba(255,107,61,.5)" } },
        axisLine: { roundCap: true, lineStyle: { width: 8, color: [[1, "rgba(146,196,180,0.14)"]] } },
        pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false }, anchor: { show: false },
        title: { show: true, offsetCenter: [0, "54%"], color: i === 1 ? "#FFB295" : MUTED, fontSize: 11.5, fontWeight: i === 1 ? 700 : 500, fontFamily: FF },
        detail: { offsetCenter: [0, "6%"], color: i === 1 ? HOT : TEXT, fontSize: 25, fontWeight: 700, fontFamily: NUM, formatter: v => Math.round(v) + "%" },
        data: [{ value: v, name: d.categories[i] }],
        emphasis: { disabled: true }
      }))
    };
  }

  /* ---------------- 图表 3：月薪走势（折线） ---------------- */
  function optSalary() {
    const d = byId.fig02.data;
    const last = d.years.length - 1;
    const hotData = d.computer.map((v, i) => i === last ? {
      value: v, label: { show: true, position: "bottom", distance: 8, formatter: p => fmt(p.value), color: "#FFB295", fontFamily: NUM, fontSize: 13, fontWeight: 700 }
    } : v);
    const engData = d.engineering.map((v, i) => i === last ? {
      value: v, label: { show: true, position: "top", distance: 8, formatter: p => fmt(p.value), color: "#8FF0DE", fontFamily: NUM, fontSize: 13, fontWeight: 700 }
    } : v);
    return {
      animationDuration: 1200,
      grid: { left: 12, right: 34, top: 42, bottom: 8, containLabel: true },
      legend: {
        top: 4, right: 10, icon: "roundRect", itemWidth: 16, itemHeight: 8, itemGap: 22,
        textStyle: { color: MUTED, fontFamily: FF, fontSize: 12.5 },
        data: ["计算机类", "工学门类平均"]
      },
      tooltip: Object.assign({}, tooltipBase, {
        trigger: "axis",
        axisPointer: { type: "line", lineStyle: { color: "rgba(255,255,255,0.25)" } },
        formatter: ps => {
          let s = `<b>${ps[0].axisValue}</b><br/>`;
          ps.forEach(p => { s += `${p.marker}${p.seriesName}：<b>${fmt(p.value)} 元/月</b><br/>`; });
          if (ps.length === 2) { const diff = ps[0].value - ps[1].value; s += `<span style="opacity:.75">${diff >= 0 ? "计算机类高" : "计算机类低"} ${Math.abs(diff)} 元</span>`; }
          return s;
        }
      }),
      xAxis: catAxis(d.years, { boundaryGap: false, axisLabel: axisLabel(MUTED, 12.5) }),
      yAxis: valAxis({ min: 6000, max: 7600, interval: 400, axisLabel: { color: DIM, fontFamily: NUM, fontSize: 11, formatter: v => fmt(v) } }),
      series: [
        {
          name: "计算机类", type: "line", data: hotData, smooth: false, symbol: "circle", symbolSize: 9,
          lineStyle: { width: 3.6, color: HOT, shadowBlur: 14, shadowColor: "rgba(255,107,61,.45)" },
          itemStyle: { color: HOT, borderColor: "#0B1715", borderWidth: 2 },
          areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "rgba(255,107,61,0.28)" }, { offset: 1, color: "rgba(255,107,61,0)" }]) },
          emphasis: { focus: "series", scale: 1.3 }
        },
        {
          name: "工学门类平均", type: "line", data: engData, smooth: false, symbol: "circle", symbolSize: 8,
          lineStyle: { width: 3.2, color: TEAL, shadowBlur: 12, shadowColor: "rgba(47,211,182,.4)" },
          itemStyle: { color: TEAL, borderColor: "#0B1715", borderWidth: 2 },
          emphasis: { focus: "series", scale: 1.3 }
        }
      ]
    };
  }

  /* ---------------- 图表 4：AI 校招岗位增速 ---------------- */
  function optAiGrowth() {
    const d = byId.fig08.data;
    return {
      animationDuration: 1000,
      grid: { left: 8, right: 62, top: 26, bottom: 8, containLabel: true },
      tooltip: Object.assign({}, tooltipBase, {
        trigger: "axis",
        axisPointer: { type: "shadow", shadowStyle: { color: "rgba(47,211,182,0.06)" } },
        formatter: p => `<b>${p[0].name}</b><br/>新发校招岗位同比：<b style="color:${HOT}">+${p[0].value}%</b>`
      }),
      xAxis: valAxis({ min: 0, max: 55, interval: 55, axisLabel: { color: DIM, fontFamily: NUM, fontSize: 10.5, formatter: "{value}%" }, splitLine: { show: false } }),
      yAxis: catAxis(d.categories, { inverse: true, axisLine: { show: false }, axisLabel: { color: TEXT, fontFamily: FF, fontSize: 12.5, fontWeight: 600 } }),
      series: [{
        type: "bar", barWidth: 20,
        data: d.values.map((v, i) => ({
          value: v,
          itemStyle: {
            borderRadius: [0, 3, 3, 0],
            color: i === 1
              ? new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#C9471D" }, { offset: 1, color: "#FF7B50" }])
              : "#476A62"
          }
        })),
        label: {
          show: true, position: "right", fontFamily: NUM, fontSize: 16, fontWeight: 700,
          color: p => p.dataIndex === 1 ? "#FFB295" : "#B8CBC4",
          formatter: p => "+" + p.value.toFixed(2).replace(/0$/, "") + "%"
        },
        showBackground: true,
        backgroundStyle: { color: "rgba(140,190,175,0.06)", borderRadius: [0, 3, 3, 0] }
      }],
      graphic: [
        { type: "text", right: 12, top: 4, style: { text: "AI 岗位增速 ≈ 整体的 13.3 倍", fill: HOT, fontFamily: FF, fontSize: 12, fontWeight: 700 } }
      ]
    };
  }

  /* ---------------- 图表 5：软件业务收入结构（环形饼图） ---------------- */
  function optDonut() {
    const d = byId.fig07 ? byId.fig06.data : byId.fig06.data;
    const items = d.items;
    return {
      animationDuration: 1000,
      color: [TEAL, "#5E93A8", GOLD, HOT],
      tooltip: Object.assign({}, tooltipBase, {
        trigger: "item",
        formatter: p => {
          const it = items[p.dataIndex];
          return `<b>${it.name}</b><br/>收入：<b style="color:${HOT}">${fmt(it.value)} 亿元</b>（占 ${it.share}%）<br/>同比增速：+${it.growth}%`;
        }
      }),
      title: {
        text: "15.48 万亿元",
        subtext: "2025 年 · 同比 +13.2%",
        left: "50%", top: "34%", textAlign: "center",
        textStyle: { color: TEXT, fontFamily: NUM, fontSize: 15, fontWeight: 700 },
        subtextStyle: { color: MUTED, fontFamily: FF, fontSize: 9.5, lineHeight: 14 },
        itemGap: 2
      },
      legend: {
        bottom: 2, left: "center", orient: "horizontal", icon: "circle",
        itemWidth: 8, itemHeight: 8, itemGap: 10,
        textStyle: { color: MUTED, fontFamily: FF, fontSize: 10.5 },
        formatter: name => name.replace("嵌入式系统软件", "嵌入式软件")
      },
      series: [{
        type: "pie", center: ["50%", "44%"], radius: ["44%", "68%"], avoidLabelOverlap: true,
        itemStyle: { borderColor: "#0B1715", borderWidth: 2.5, borderRadius: 3 },
        label: { show: true, position: "outside", formatter: p => p.percent + "%", fontFamily: NUM, fontSize: 11, fontWeight: 700, color: "#D8E8E2" },
        labelLine: { show: true, length: 8, length2: 5, lineStyle: { color: "rgba(140,190,175,0.45)" } },
        emphasis: { scale: true, scaleSize: 5, itemStyle: { shadowBlur: 18, shadowColor: "rgba(47,211,182,.35)" } },
        data: items.map(it => ({ name: it.name, value: it.value }))
      }]
    };
  }

  /* ---------------- 图表 6：2025 届高薪专业 TOP10（横向条形） ---------------- */
  function optTop() {
    const rows = byId.fig04.data.rows.filter(r => r.kind === "top" || r.kind === "cs-top").slice().reverse();
    return {
      animationDuration: 1100,
      grid: { left: 8, right: 54, top: 5, bottom: 5, containLabel: true },
      tooltip: Object.assign({}, tooltipBase, {
        trigger: "axis",
        axisPointer: { type: "shadow", shadowStyle: { color: "rgba(47,211,182,0.06)" } },
        formatter: p => { const r = rows[p[0].dataIndex]; return `<b>${r.name}</b><br/>毕业半年后平均月收入：<b style="color:${r.kind === "cs-top" ? HOT : TEAL}">${fmt(r.value)} 元</b>` + (r.kind === "cs-top" ? "<br/><span style='opacity:.75'>计算机类专业 · 前十中唯一</span>" : ""); }
      }),
      xAxis: valAxis({ min: 6000, max: 8000, interval: 500, axisLabel: { color: DIM, fontFamily: NUM, fontSize: 10.5, formatter: v => (v / 1000) + "k" }, splitLine: { lineStyle: { color: GRID, type: "dashed" } } }),
      yAxis: catAxis(rows.map(r => r.name), {
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: val => val === "信息安全" ? "#FFB295" : "#C6D9D2", fontFamily: FF, fontSize: 11.5, fontWeight: val => val === "信息安全" ? 700 : 500 }
      }),
      series: [{
        type: "bar", barWidth: 12,
        data: rows.map(r => ({
          value: r.value,
          itemStyle: {
            borderRadius: [0, 3, 3, 0],
            color: r.kind === "cs-top"
              ? new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#C9471D" }, { offset: 1, color: "#FF8A63" }])
              : new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#0E7F6E" }, { offset: 1, color: "#2FD3B6" }])
          }
        })),
        label: {
          show: true, position: "right", distance: 6, fontFamily: NUM, fontSize: 11.5, fontWeight: 700,
          color: p => rows[p.dataIndex].kind === "cs-top" ? "#FFB295" : "#CFE2DB",
          formatter: p => fmt(p.value)
        },
        showBackground: true,
        backgroundStyle: { color: "rgba(140,190,175,0.05)", borderRadius: [0, 3, 3, 0] }
      }]
    };
  }

  /* ---------------- 图表 7：AI 三大核心岗位（矩形树图） ---------------- */
  function optTreemap() {
    const rows = byId.fig14.data.rows;
    const colors = ["#0E8E7A", "#D24D21", "#B98727"];
    return {
      animationDuration: 900,
      tooltip: Object.assign({}, tooltipBase, {
        trigger: "item",
        formatter: p => `<b>${p.name}</b><br/>平均招聘月薪：<b style="color:${HOT}">${fmt(p.value)} 元</b><br/>招聘职位数同比：<b>+${p.data.growth}%</b>`
      }),
      series: [{
        type: "treemap", roam: false, nodeClick: false, breadcrumb: { show: false },
        left: 2, right: 2, top: 6, bottom: 2, squareRatio: 1.0,
        label: {
          show: true, position: "insideCenter",
          formatter: p => {
            if (p.value < 8000) return `{small|数据标注 / AI 训练师}\n{salaryS|月薪 ¥${fmt(p.value)}}\n{growthS|需求 +${p.data.growth}%}`;
            return `{name|${p.name}}\n{salary|月薪 ¥${fmt(p.value)}}\n{growth|需求 +${p.data.growth}%}`;
          },
          rich: {
            name: { fontFamily: FF, fontSize: 14, fontWeight: 700, color: "#FFFFFF", lineHeight: 23, align: "center" },
            salary: { fontFamily: NUM, fontSize: 21, fontWeight: 700, color: "#FFFFFF", lineHeight: 30, align: "center" },
            growth: { fontFamily: FF, fontSize: 11.5, color: "rgba(255,255,255,.9)", lineHeight: 18, align: "center" },
            small: { fontFamily: FF, fontSize: 11.5, fontWeight: 700, color: "#FFFFFF", lineHeight: 17, align: "center" },
            salaryS: { fontFamily: NUM, fontSize: 15, fontWeight: 700, color: "#FFFFFF", lineHeight: 21, align: "center" },
            growthS: { fontFamily: FF, fontSize: 10.5, color: "rgba(255,255,255,.9)", lineHeight: 16, align: "center" }
          }
        },
        itemStyle: { borderColor: "#0B1715", borderWidth: 3, gapWidth: 3, borderRadius: 3 },
        data: rows.map((r, i) => ({ name: r.name, value: r.salary, growth: r.growth, itemStyle: { color: colors[i] } }))
      }]
    };
  }

  /* ---------------- 自适应缩放 ---------------- */
  function fit() {
    const st = document.getElementById("stage");
    if (!st) return;
    const w = window.innerWidth, h = window.innerHeight;
    const s = Math.min(w / 1920, h / 1080);
    const x = Math.round((w - 1920 * s) / 2), y = Math.round((h - 1080 * s) / 2);
    st.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  }

  /* ---------------- 时钟 ---------------- */
  function tickClock() {
    const now = new Date();
    const pad = n => String(n).padStart(2, "0");
    const weeks = ["日", "一", "二", "三", "四", "五", "六"];
    const t = document.getElementById("clockTime");
    const d = document.getElementById("clockDate");
    if (t) t.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    if (d) d.textContent = `${now.getFullYear()}年${pad(now.getMonth() + 1)}月${pad(now.getDate())}日 星期${weeks[now.getDay()]} · 数据截至 2026-12-30`;
  }

  /* ---------------- 全屏 ---------------- */
  function setupFullscreen() {
    const btn = document.getElementById("fsBtn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      } else {
        document.exitFullscreen && document.exitFullscreen();
      }
    });
    document.addEventListener("fullscreenchange", () => {
      btn.textContent = document.fullscreenElement ? "退出全屏" : "全屏";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    fit();
    window.addEventListener("resize", fit);
    tickClock();
    setInterval(tickClock, 1000);
    setupFullscreen();
    if (!window.echarts) return;
    mount("bsGraduates", optGraduates());
    mount("bsGauge", optGauge());
    mount("bsSalary", optSalary());
    mount("bsAiGrowth", optAiGrowth());
    mount("bsDonut", optDonut());
    mount("bsTop", optTop());
    mount("bsTreemap", optTreemap());
    window.__BS_CHARTS__ = charts;
    window.__BS_READY__ = true;
  });
})();
