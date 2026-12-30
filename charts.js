/* ECharts option builders for the "温差" report.
 * Every builder returns a fresh option object. `staticMode` disables animation for PNG export.
 */
(function () {
  const C = {
    ink: "#13201F",
    sub: "#4F605B",
    muted: "#81908A",
    grid: "#DDE3DC",
    paper: "#F6F4EE",
    white: "#FFFFFF",
    hot: "#E6582C",
    hotDeep: "#BD3E18",
    hotSoft: "#F8D9CC",
    teal: "#0E5C52",
    tealMid: "#3D7D72",
    tealSoft: "#D9E6E1",
    gold: "#D59A32",
    slate: "#5E7B86",
    base: "#A9B5AF",
    cool: "#E8ECE7"
  };
  const FF = "'Noto Sans SC','Microsoft YaHei',sans-serif";
  const NUM = "'Bahnschrift','Noto Sans SC','Microsoft YaHei',sans-serif";
  const fmt = (n) => Number(n).toLocaleString("en-US");

  const baseText = {
    fontFamily: FF,
    color: C.ink
  };

  function baseTooltip(trigger = "axis", extra = {}) {
    return Object.assign({
      trigger: trigger,
      confine: true,
      backgroundColor: "rgba(19,32,31,0.94)",
      borderWidth: 0,
      padding: [12, 14],
      textStyle: { color: "#F7F4ED", fontFamily: FF, fontSize: 13 },
      extraCssText: "border-radius:4px;box-shadow:0 10px 30px rgba(19,32,31,.18);line-height:1.65;",
      axisPointer: trigger === "axis" ? { type: "shadow", shadowStyle: { color: "rgba(14,92,82,.06)" } } : undefined
    }, extra);
  }

  function baseGrid(extra = {}) {
    return Object.assign({ left: 64, right: 32, top: 66, bottom: 44, containLabel: true }, extra);
  }

  const builders = {};

  /* 01 毕业生规模 */
  builders.fig01 = function (d, staticMode) {
    return {
      animation: !staticMode,
      animationDuration: 900,
      textStyle: baseText,
      grid: baseGrid({ left: 62, right: 38, top: 66, bottom: 42 }),
      tooltip: baseTooltip("axis", {
        formatter: function (p) {
          const i = p[0].dataIndex;
          return `<b>${d.years[i]} 届</b><br/>毕业生规模：<b>${fmt(p[0].value)} 万人</b>` + (d.increments[i] != null ? `<br/>同比增量：<b>+${d.increments[i]} 万人</b>` : "");
        }
      }),
      xAxis: {
        type: "category", data: d.years, axisTick: { show: false },
        axisLine: { lineStyle: { color: "#BCC8C1" } },
        axisLabel: { color: C.sub, fontFamily: NUM, fontSize: 13, formatter: v => v === "2027E" ? "2027E*" : v }
      },
      yAxis: {
        type: "value", name: "毕业生规模（万人）", min: 0, max: 1450, interval: 250,
        nameTextStyle: { color: C.muted, fontFamily: FF, fontSize: 12, padding: [0, 0, 8, 0] },
        axisLabel: { color: C.muted, fontFamily: NUM, fontSize: 12 },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      series: [{
        name: "毕业生规模", type: "bar", data: d.graduates.map((v, i) => ({
          value: v,
          itemStyle: { color: i === d.graduates.length - 1 ? C.hot : C.teal, borderRadius: [3, 3, 0, 0] }
        })),
        barWidth: "44%",
        label: { show: true, position: "top", fontFamily: NUM, fontSize: 15, fontWeight: 700, color: C.ink, formatter: p => fmt(p.value) },
        emphasis: { itemStyle: { color: C.hotDeep } }
      }],
      graphic: [
        { type: "text", left: 16, top: 10, style: { text: "2022 → 2027E：累计增加 223 万人（+20.7%）", fill: C.hotDeep, fontFamily: FF, fontSize: 13.5, fontWeight: 700 } },
        { type: "text", right: 14, bottom: 6, style: { text: "＊2026、2027 届为教育部预计值", fill: C.muted, fontFamily: FF, fontSize: 11 } }
      ]
    };
  };

  /* 02 计算机类 vs 工学月收入 */
  builders.fig02 = function (d, staticMode) {
    return {
      animation: !staticMode,
      animationDuration: 1000,
      textStyle: baseText,
      grid: baseGrid({ left: 66, right: 110, top: 66, bottom: 40 }),
      legend: {
        top: 8, right: 12, itemWidth: 18, itemHeight: 8, itemGap: 22,
        textStyle: { color: C.sub, fontFamily: FF, fontSize: 12.5 }
      },
      tooltip: baseTooltip("axis", {
        formatter: function (ps) {
          let s = `<b>${ps[0].axisValue}</b><br/>`;
          ps.forEach(p => s += `${p.marker}${p.seriesName}：<b>${fmt(p.value)} 元/月</b><br/>`);
          if (ps.length === 2) {
            const diff = ps[0].value - ps[1].value;
            s += `<span style="opacity:.75">${diff >= 0 ? "计算机类高" : "计算机类低"} ${Math.abs(diff)} 元</span>`;
          }
          return s;
        }
      }),
      xAxis: {
        type: "category", data: d.years, boundaryGap: false, axisTick: { show: false },
        axisLine: { lineStyle: { color: "#BCC8C1" } },
        axisLabel: { color: C.sub, fontFamily: NUM, fontSize: 12.5 }
      },
      yAxis: {
        type: "value", min: 6000, max: 7400, interval: 200,
        name: "平均月收入（元）",
        nameTextStyle: { color: C.muted, fontFamily: FF, fontSize: 12, padding: [0, 0, 8, 0] },
        axisLabel: { color: C.muted, fontFamily: NUM, fontSize: 12, formatter: v => fmt(v) },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      series: [
        {
          name: "计算机类", type: "line", data: d.computer.map((v, i) => i === 0 ? { value: v, label: { show: true, position: "right", fontFamily: NUM, fontSize: 12.5, fontWeight: 700, color: C.hot, formatter: p => fmt(p.value), textBorderColor: "#fffefa", textBorderWidth: 3 } } : v),
          symbol: "circle", symbolSize: 9, smooth: false,
          lineStyle: { width: 4, color: C.hot },
          itemStyle: { color: C.hot, borderColor: "#fff", borderWidth: 2 },
          areaStyle: {
            color: {
              type: "linear", x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [{ offset: 0, color: "rgba(230,88,44,.16)" }, { offset: 1, color: "rgba(230,88,44,0)" }]
            }
          },
          label: { show: true, position: "top", fontFamily: NUM, fontSize: 12.5, fontWeight: 700, color: C.hot, formatter: p => fmt(p.value), distance: 10 },
          emphasis: { focus: "series", scale: 1.25 },
          markPoint: {
            symbol: "roundRect", symbolSize: [1, 1], silent: true,
            label: { show: false }, data: []
          }
        },
        {
          name: "工学门类平均", type: "line", data: d.engineering.map((v, i) => i === d.engineering.length - 1 ? { value: v, label: { position: "top", color: C.teal, fontFamily: NUM, fontSize: 12, formatter: p => fmt(p.value) } } : i === 0 ? { value: v, label: { show: true, position: "right", fontFamily: NUM, fontSize: 12, fontWeight: 600, color: C.teal, formatter: p => fmt(p.value), textBorderColor: "#fffefa", textBorderWidth: 3 } } : v),
          symbol: "circle", symbolSize: 8, smooth: false,
          lineStyle: { width: 3.2, color: C.teal, type: "solid" },
          itemStyle: { color: C.teal, borderColor: "#fff", borderWidth: 2 },
          label: { show: true, position: "bottom", fontFamily: NUM, fontSize: 12, color: C.teal, formatter: p => fmt(p.value), distance: 10 },
          emphasis: { focus: "series", scale: 1.25 }
        }
      ]
    };
  };

  /* 03 专业相关度：三只仪表盘 */
  builders.fig03 = function (d, staticMode) {
    const colors = [C.tealMid, C.hot, C.base];
    const centers = [["17%", "54%"], ["50%", "54%"], ["83%", "54%"]];
    return {
      animation: !staticMode,
      animationDuration: 900,
      textStyle: baseText,
      tooltip: {
        trigger: "item", confine: true,
        backgroundColor: "rgba(19,32,31,0.94)", borderWidth: 0, padding: [12, 14],
        textStyle: { color: "#F7F4ED", fontFamily: FF, fontSize: 13 },
        formatter: p => `<b>${p.name}</b><br/>工作与专业相关度：<b>${p.value}%</b>`
      },
      series: d.values.map((v, i) => ({
        type: "gauge",
        center: centers[i],
        radius: "76%",
        startAngle: 210,
        endAngle: -30,
        min: 0,
        max: 100,
        splitNumber: 5,
        progress: { show: true, width: 13, roundCap: true, itemStyle: { color: colors[i] } },
        axisLine: { roundCap: true, lineStyle: { width: 13, color: [[1, "#E4E9E3"]] } },
        pointer: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        anchor: { show: false },
        title: {
          show: true, offsetCenter: [0, "48%"], color: i === 1 ? C.hotDeep : C.sub,
          fontSize: 13, fontWeight: i === 1 ? 800 : 600, fontFamily: FF
        },
        detail: {
          valueAnimation: !staticMode, offsetCenter: [0, "4%"],
          color: i === 1 ? C.hot : C.ink, fontSize: 34, fontWeight: 700, fontFamily: NUM,
          formatter: val => Math.round(val) + "%"
        },
        data: [{ value: v, name: d.categories[i] }],
        emphasis: { disabled: true }
      })),
      graphic: [
        { type: "text", right: 12, bottom: 6, style: { text: "数据：麦可思《2026 年中国本科生就业报告》", fill: C.muted, fontFamily: FF, fontSize: 11 } },
        { type: "text", left: 4, top: 4, style: { text: "工作与专业相关度 · %", fill: C.muted, fontFamily: FF, fontSize: 12 } }
      ]
    };
  };

  /* 04 高薪专业 TOP10 */
  builders.fig04 = function (d, staticMode) {
    const rows = d.rows;
    const cats = rows.map(r => r.name);
    const valueOf = (r, kinds) => kinds.includes(r.kind) ? r.value : null;
    return {
      animation: !staticMode,
      animationDuration: 950,
      textStyle: baseText,
      grid: baseGrid({ left: 142, right: 86, top: 54, bottom: 34 }),
      legend: {
        top: 8, right: 10, itemWidth: 14, itemHeight: 8, itemGap: 18,
        textStyle: { color: C.sub, fontFamily: FF, fontSize: 12 }
      },
      tooltip: baseTooltip("axis", { formatter: p => { const q = p.find(x => x.value != null); return `<b>${q.name}</b><br/>毕业半年后平均月收入：<b>${fmt(q.value)} 元</b>`; } }),
      xAxis: {
        type: "value", min: 6000, max: 8000, interval: 500,
        axisLabel: { color: C.muted, fontFamily: NUM, formatter: v => fmt(v) },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      yAxis: {
        type: "category", data: cats,
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: {
          color: function (val) {
            const r = rows.find(x => x.name === val);
            if (!r) return C.ink;
            if (r.kind === "cs" || r.kind === "cs-top") return C.hot;
            if (r.kind === "base") return C.muted;
            return C.ink;
          },
          fontFamily: FF, fontSize: 12.5,
          formatter: val => val === "信息安全" ? "信息安全 ★" : val
        }
      },
      series: [
        {
          name: "其他高薪专业", type: "bar", stack: "rank", barWidth: 17,
          data: rows.map(r => valueOf(r, ["top"])),
          itemStyle: { color: C.tealMid, borderRadius: [0, 3, 3, 0] },
          label: { show: true, position: "right", fontFamily: NUM, fontSize: 12.5, fontWeight: 700, color: C.ink, formatter: p => p.value ? fmt(p.value) : "" }
        },
        {
          name: "计算机类相关", type: "bar", stack: "rank", barWidth: 17,
          data: rows.map(r => valueOf(r, ["cs", "cs-top"])),
          itemStyle: { color: C.hot, borderRadius: [0, 3, 3, 0] },
          label: { show: true, position: "right", fontFamily: NUM, fontSize: 12.5, fontWeight: 700, color: C.hotDeep, formatter: p => p.value ? fmt(p.value) : "" }
        },
        {
          name: "基准：本科平均", type: "bar", stack: "rank", barWidth: 17,
          data: rows.map(r => valueOf(r, ["base"])),
          itemStyle: { color: C.base, borderRadius: [0, 3, 3, 0] },
          label: { show: true, position: "right", fontFamily: NUM, fontSize: 12.5, fontWeight: 700, color: C.sub, formatter: p => p.value ? fmt(p.value) : "" }
        }
      ]
    };
  };

  /* 05 IT 行业平均工资 */
  builders.fig05 = function (d, staticMode) {
    const cats = d.groups;
    return {
      animation: !staticMode,
      textStyle: baseText,
      grid: baseGrid({ left: 96, right: 110, top: 62, bottom: 38 }),
      legend: {
        top: 8, right: 12, itemWidth: 16, itemHeight: 8, itemGap: 20,
        textStyle: { color: C.sub, fontFamily: FF, fontSize: 12.5 }
      },
      tooltip: baseTooltip("axis", {
        formatter: function (ps) {
          const i = ps[0].dataIndex;
          return `<b>${cats[i]}</b><br/>${ps[0].marker}IT 行业：<b>${fmt(d.it[i])} 元/年</b>（名义 +${d.growthIt[i]}%）<br/>${ps[1].marker}全国平均：<b>${fmt(d.all[i])} 元/年</b>（名义 +${d.growthAll[i]}%）<br/><span style="opacity:.75">IT / 全国 = ${(d.it[i] / d.all[i]).toFixed(2)} 倍</span>`;
        }
      }),
      xAxis: {
        type: "value", min: 0, max: 280000, interval: 70000,
        axisLabel: { color: C.muted, fontFamily: NUM, formatter: v => (v / 10000) + "万" },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      yAxis: {
        type: "category", inverse: true, data: cats,
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: C.ink, fontFamily: FF, fontSize: 13.5, fontWeight: 600 }
      },
      series: [
        {
          name: "IT 行业", type: "bar", barWidth: 24, barGap: "20%",
          data: d.it, itemStyle: { color: C.hot, borderRadius: [0, 3, 3, 0] },
          label: { show: true, position: "right", fontFamily: NUM, fontSize: 14, fontWeight: 700, color: C.hotDeep, formatter: p => fmt(p.value) }
        },
        {
          name: "全国平均", type: "bar", barWidth: 24,
          data: d.all, itemStyle: { color: C.base, borderRadius: [0, 3, 3, 0] },
          label: { show: true, position: "right", fontFamily: NUM, fontSize: 13.5, color: C.sub, formatter: p => fmt(p.value) }
        }
      ]
    };
  };

  /* 06 软件业务收入结构：环形饼图 */
  builders.fig06 = function (d, staticMode) {
    const items = d.items;
    const colors = [C.teal, C.slate, C.gold, C.hot];
    return {
      animation: !staticMode,
      animationDuration: 900,
      textStyle: baseText,
      color: colors,
      tooltip: {
        trigger: "item", confine: true,
        backgroundColor: "rgba(19,32,31,0.94)", borderWidth: 0, padding: [12, 14],
        textStyle: { color: "#F7F4ED", fontFamily: FF, fontSize: 13 },
        formatter: p => `<b>${p.name}</b><br/>收入：<b>${fmt(p.value)} 亿元</b>（占 ${items[p.dataIndex].share}%）<br/>同比增速：<b>+${items[p.dataIndex].growth}%</b>`
      },
      title: {
        text: "15.48 万亿元",
        subtext: "2025 年软件业务收入\n同比 +13.2%",
        left: "30%", top: "40%", textAlign: "center",
        textStyle: { color: C.ink, fontFamily: NUM, fontSize: 28, fontWeight: 700 },
        subtextStyle: { color: C.sub, fontFamily: FF, fontSize: 12, lineHeight: 19 },
        itemGap: 4
      },
      legend: {
        orient: "vertical", right: "4%", top: "13%", itemWidth: 12, itemHeight: 12, itemGap: 18,
        icon: "circle",
        textStyle: { color: C.ink, fontFamily: FF, fontSize: 12.5 },
        formatter: function (name) {
          const it = items.find(x => x.name === name);
          return `${name}  ${fmt(it.value)} 亿元 · +${it.growth}%`;
        }
      },
      series: [{
        name: "2025 年软件业务收入", type: "pie",
        center: ["30%", "52%"], radius: ["40%", "66%"], avoidLabelOverlap: true,
        itemStyle: { borderColor: "#fff", borderWidth: 4, borderRadius: 4 },
        label: { show: true, position: "outside", formatter: p => p.percent + "%", fontFamily: NUM, fontSize: 13, fontWeight: 700, color: C.ink },
        labelLine: { show: true, length: 10, length2: 8, lineStyle: { color: "#AEB9B2" } },
        emphasis: { scale: true, scaleSize: 6, itemStyle: { shadowBlur: 16, shadowColor: "rgba(19,32,31,.2)" } },
        data: items.map(it => ({ name: it.name, value: it.value }))
      }],
      graphic: [
        { type: "text", right: 10, bottom: 6, style: { text: "数据：工业和信息化部《2025 年软件业运行情况》", fill: C.muted, fontFamily: FF, fontSize: 11 } }
      ]
    };
  };

  /* 07 区域软件业增速 */
  builders.fig07 = function (d, staticMode) {
    const rows = d.rows;
    return {
      animation: !staticMode,
      textStyle: baseText,
      grid: baseGrid({ left: 52, right: 34, top: 56, bottom: 50 }),
      tooltip: baseTooltip("axis", { formatter: p => `<b>${p[0].name}</b><br/>软件业务收入同比：<b>+${p[0].value}%</b>` }),
      xAxis: {
        type: "category", data: rows.map(r => r.name), axisTick: { show: false },
        axisLine: { lineStyle: { color: "#BCC8C1" } },
        axisLabel: { color: C.sub, fontFamily: FF, fontSize: 12.5, interval: 0 }
      },
      yAxis: {
        type: "value", min: 0, max: 18, interval: 3,
        axisLabel: { color: C.muted, fontFamily: NUM, formatter: "{value}%" },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      series: [{
        type: "bar", barWidth: "44%",
        data: rows.map((r, i) => {
          let color = C.teal;
          if (r.baseline) color = C.base;
          else if (i < 2) color = C.hot;
          return { value: r.value, itemStyle: { color: color, borderRadius: [3, 3, 0, 0] } };
        }),
        label: { show: true, position: "top", fontFamily: NUM, fontSize: 13.5, fontWeight: 700, color: C.ink, formatter: p => "+" + p.value + "%" },
        emphasis: { itemStyle: { color: C.hotDeep } }
      }],
      graphic: [
        { type: "text", right: 12, top: 12, style: { text: "前五收入省份：上海 +22.0% · 北京 +15.3% · 江苏 +14.4% · 山东 +11.1% · 广东 +10.9%", fill: C.sub, fontFamily: FF, fontSize: 11.5 } }
      ]
    };
  };

  /* 08 校招岗位增速 */
  builders.fig08 = function (d, staticMode) {
    return {
      animation: !staticMode,
      textStyle: baseText,
      grid: baseGrid({ left: 134, right: 86, top: 56, bottom: 38 }),
      tooltip: baseTooltip("axis", { formatter: p => `<b>${p[0].name}</b><br/>同比增速：<b>+${p[0].value}%</b>` }),
      xAxis: {
        type: "value", min: 0, max: 55, interval: 10,
        axisLabel: { color: C.muted, fontFamily: NUM, formatter: "{value}%" },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      yAxis: {
        type: "category", inverse: true, data: d.categories,
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: C.ink, fontFamily: FF, fontSize: 13.5, fontWeight: 600 }
      },
      series: [{
        type: "bar", barWidth: 28,
        data: d.values.map((v, i) => ({ value: v, itemStyle: { color: i === 1 ? C.hot : C.base, borderRadius: [0, 3, 3, 0] } })),
        label: { show: true, position: "right", fontFamily: NUM, fontSize: 17, fontWeight: 700, color: C.ink, formatter: p => "+" + p.value.toFixed(2) + "%" }
      }],
      graphic: [
        { type: "text", right: 12, top: 10, style: { text: "AI 岗位增速 ≈ 整体的 13.3 倍", fill: C.hotDeep, fontFamily: FF, fontSize: 13.5, fontWeight: 700 } }
      ]
    };
  };

  /* 09 AI 渗透率 */
  builders.fig09 = function (d, staticMode) {
    return {
      animation: !staticMode,
      textStyle: baseText,
      grid: baseGrid({ left: 142, right: 86, top: 56, bottom: 38 }),
      tooltip: baseTooltip("axis", { formatter: p => `<b>${p[0].name}</b><br/>AI 渗透率：<b>${p[0].value}%</b>` }),
      xAxis: {
        type: "value", min: 0, max: 45, interval: 10,
        axisLabel: { color: C.muted, fontFamily: NUM, formatter: "{value}%" },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      yAxis: {
        type: "category", inverse: true, data: d.categories,
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: C.ink, fontFamily: FF, fontSize: 13.5, fontWeight: 600 }
      },
      series: [{
        type: "bar", barWidth: 28,
        data: d.values.map((v, i) => ({ value: v, itemStyle: { color: i === 1 ? C.hot : C.base, borderRadius: [0, 3, 3, 0] } })),
        label: { show: true, position: "right", fontFamily: NUM, fontSize: 17, fontWeight: 700, color: C.ink, formatter: "{c}%" }
      }],
      graphic: [
        { type: "text", right: 12, top: 10, style: { text: "↑ 11.15 个百分点", fill: C.hotDeep, fontFamily: FF, fontSize: 13.5, fontWeight: 700 } }
      ]
    };
  };

  /* 10 2026 Q3 应届岗位 */
  builders.fig10 = function (d, staticMode) {
    const rows = d.rows;
    return {
      animation: !staticMode,
      textStyle: baseText,
      grid: baseGrid({ left: 140, right: 310, top: 42, bottom: 38 }),
      tooltip: baseTooltip("axis", {
        formatter: function (p) {
          const r = rows[p[0].dataIndex];
          return `<b>${r.name}</b><br/>应届职位同比：<b>+${r.growth}%</b>` + (r.salary ? `<br/>平均招聘月薪：<b>${fmt(r.salary)} 元</b>` : "");
        }
      }),
      xAxis: {
        type: "value", min: 0, max: 70, interval: 10,
        axisLabel: { color: C.muted, fontFamily: NUM, formatter: "{value}%" },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      yAxis: {
        type: "category", inverse: true, data: rows.map(r => r.name),
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: C.ink, fontFamily: FF, fontSize: 13.5, fontWeight: 600 }
      },
      series: [{
        type: "bar", barWidth: 25,
        data: rows.map(r => ({ value: r.growth, itemStyle: { color: r.hot ? C.hot : C.tealMid, borderRadius: [0, 3, 3, 0] } })),
        label: {
          show: true, position: "right", fontFamily: FF, fontSize: 12.5, color: C.ink,
          formatter: p => {
            const r = rows[p.dataIndex];
            return `+${r.growth}%` + (r.salary ? `   ·   月薪 ${fmt(r.salary)} 元` : "");
          }
        },
        emphasis: { itemStyle: { color: C.hotDeep } }
      }],
      graphic: [
        { type: "text", right: 12, top: 10, style: { text: "面向应届生 · 2026 年三季度", fill: C.muted, fontFamily: FF, fontSize: 12 } }
      ]
    };
  };

  /* 11 2025Q4 岗位增速 x 月薪 */
  builders.fig11 = function (d, staticMode) {
    const pts = d.points;
    return {
      animation: !staticMode,
      animationDuration: 800,
      textStyle: baseText,
      grid: baseGrid({ left: 76, right: 60, top: 64, bottom: 58 }),
      tooltip: {
        trigger: "item", confine: true,
        backgroundColor: "rgba(19,32,31,0.94)", borderWidth: 0, padding: [12, 14],
        textStyle: { color: "#F7F4ED", fontFamily: FF, fontSize: 13 },
        formatter: p => `<b>${p.data.name}</b><br/>招聘职位数同比：<b>+${p.data.value[0]}%</b><br/>平均招聘月薪：<b>${fmt(p.data.value[1])} 元</b>`
      },
      xAxis: {
        type: "value", min: 0, max: 125, interval: 25,
        name: "招聘职位数同比增速（%）", nameLocation: "middle", nameGap: 34,
        nameTextStyle: { color: C.sub, fontFamily: FF, fontSize: 12.5 },
        axisLabel: { color: C.muted, fontFamily: NUM, formatter: "{value}%" },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { lineStyle: { color: "#BCC8C1" } }, axisTick: { show: false }
      },
      yAxis: {
        type: "value", min: 14000, max: 28000, interval: 3500,
        name: "平均招聘月薪（元/月）", nameTextStyle: { color: C.sub, fontFamily: FF, fontSize: 12.5, padding: [0, 0, 10, 0] },
        axisLabel: { color: C.muted, fontFamily: NUM, formatter: v => (v / 1000) + "k" },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      series: [{
        type: "scatter",
        data: pts.map(p => ({
          name: p.name, value: [p.growth, p.salary], group: p.group, labelPos: p.labelPos,
          symbolSize: 18 + (p.salary - 14000) / 3500 * 3.2,
          itemStyle: { color: p.group === "ai" ? C.hot : C.teal, opacity: .92, borderColor: "#fff", borderWidth: 2 },
          label: { show: true, position: p.labelPos, formatter: p.name, fontFamily: FF, fontSize: 12, color: C.ink, fontWeight: 600, distance: 8 }
        })),
        emphasis: { scale: 1.25, itemStyle: { shadowBlur: 16, shadowColor: "rgba(230,88,44,.35)" } },
        markLine: {
          silent: true, symbol: "none",
          lineStyle: { color: C.base, type: "dashed", width: 1.2 },
          label: { show: true, position: "insideEndTop", formatter: "2 万元/月", color: C.muted, fontFamily: FF, fontSize: 11 },
          data: [{ yAxis: 20000 }]
        }
      }],
      graphic: [
        { type: "text", right: 12, top: 8, style: { text: "● 算法 / 机器人 / 导航       ● 硬件 / 嵌入式 / 无人机", fill: C.sub, fontFamily: FF, fontSize: 11.5 } }
      ]
    };
  };

  /* 12 城市分布 */
  builders.fig12 = function (d, staticMode) {
    const rows = d.rows;
    return {
      animation: !staticMode,
      textStyle: baseText,
      grid: baseGrid({ left: 88, right: 80, top: 52, bottom: 38 }),
      tooltip: baseTooltip("axis", { formatter: p => `<b>${p[0].name}</b><br/>新一代信息技术职位数占全国：<b>${p[0].value}%</b>` }),
      xAxis: {
        type: "value", min: 0, max: 10.5, interval: 2,
        axisLabel: { color: C.muted, fontFamily: NUM, formatter: "{value}%" },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      yAxis: {
        type: "category", inverse: true, data: rows.map(r => r.name),
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { color: C.ink, fontFamily: FF, fontSize: 14, fontWeight: 600 }
      },
      series: [{
        type: "bar", barWidth: 28,
        data: rows.map((r, i) => ({ value: r.value, itemStyle: { color: i === 0 ? C.hot : C.teal, borderRadius: [0, 3, 3, 0] } })),
        label: { show: true, position: "right", fontFamily: NUM, fontSize: 16, fontWeight: 700, color: C.ink, formatter: "{c}%" }
      }],
      graphic: [
        { type: "text", right: 12, top: 10, style: { text: "TOP5 合计 31.0%", fill: C.hotDeep, fontFamily: FF, fontSize: 13.5, fontWeight: 700 } }
      ]
    };
  };

  /* 13 城市层级 */
  builders.fig13 = function (d, staticMode) {
    return {
      animation: !staticMode,
      textStyle: baseText,
      grid: baseGrid({ left: 64, right: 42, top: 62, bottom: 62 }),
      legend: {
        top: 8, right: 12, itemWidth: 16, itemHeight: 8, itemGap: 22,
        textStyle: { color: C.sub, fontFamily: FF, fontSize: 12.5 }
      },
      tooltip: baseTooltip("axis", {
        formatter: function (ps) {
          let s = `<b>${ps[0].axisValue}</b><br/>`;
          ps.forEach(p => s += `${p.marker}${p.seriesName}：<b>${p.value}%</b><br/>`);
          if (ps[0].axisValue !== "二三线及以下" && d.salary2025) s += `<span style="opacity:.75">2025 届平均月收入：${fmt(d.salary2025[ps[0].axisValue])} 元</span>`;
          return s;
        }
      }),
      xAxis: {
        type: "category", data: d.tiers, axisTick: { show: false },
        axisLine: { lineStyle: { color: "#BCC8C1" } },
        axisLabel: { color: C.ink, fontFamily: FF, fontSize: 13.5, fontWeight: 600 }
      },
      yAxis: {
        type: "value", min: 0, max: 70, interval: 10,
        axisLabel: { color: C.muted, fontFamily: NUM, formatter: "{value}%" },
        splitLine: { lineStyle: { color: C.grid, type: "dashed" } },
        axisLine: { show: false }, axisTick: { show: false }
      },
      series: [
        {
          name: "2021 届", type: "bar", barWidth: 28, barGap: "20%",
          data: d.y2021, itemStyle: { color: C.base, borderRadius: [3, 3, 0, 0] },
          label: { show: true, position: "top", fontFamily: NUM, fontSize: 13, color: C.sub, formatter: "{c}%" }
        },
        {
          name: "2025 届", type: "bar", barWidth: 28,
          data: d.y2025, itemStyle: { color: C.teal, borderRadius: [3, 3, 0, 0] },
          label: { show: true, position: "top", fontFamily: NUM, fontSize: 14, fontWeight: 700, color: C.ink, formatter: "{c}%" }
        }
      ],
      graphic: [
        { type: "text", right: 14, bottom: 6, style: { text: "2025 届平均月收入：一线 8051 元 · 新一线 6622 元", fill: C.muted, fontFamily: FF, fontSize: 11 } }
      ]
    };
  };

  /* 14 AI 核心岗位：矩形树图 */
  builders.fig14 = function (d, staticMode) {
    const rows = d.rows;
    const colors = [C.teal, C.hot, C.gold];
    return {
      animation: !staticMode,
      animationDuration: 800,
      textStyle: baseText,
      tooltip: {
        trigger: "item", confine: true,
        backgroundColor: "rgba(19,32,31,0.94)", borderWidth: 0, padding: [12, 14],
        textStyle: { color: "#F7F4ED", fontFamily: FF, fontSize: 13 },
        formatter: p => `<b>${p.name}</b><br/>平均招聘月薪：<b>${fmt(p.value)} 元</b><br/>招聘职位数同比：<b>+${p.data.growth}%</b>`
      },
      series: [{
        type: "treemap",
        roam: false, nodeClick: false, breadcrumb: { show: false },
        left: 10, right: 10, top: 14, bottom: 10,
        squareRatio: 1.15,
        label: {
          show: true, position: "insideCenter",
          formatter: p => `{name|${p.name.replace(" / ", "/")}}\n{salary|月薪 ¥${fmt(p.value)}}\n{growth|需求 +${p.data.growth}%}`,
          rich: {
            name: { fontFamily: FF, fontSize: 14, fontWeight: 700, color: "#FFFFFF", lineHeight: 24, align: "center" },
            salary: { fontFamily: NUM, fontSize: 21, fontWeight: 700, color: "#FFFFFF", lineHeight: 31, align: "center" },
            growth: { fontFamily: FF, fontSize: 12.5, color: "rgba(255,255,255,.88)", lineHeight: 20, align: "center" },
            small: { fontFamily: FF, fontSize: 11.5, fontWeight: 700, color: "#FFFFFF", lineHeight: 16, align: "center" }
          }
        },
        itemStyle: { borderColor: "#FFFFFF", borderWidth: 4, gapWidth: 4, borderRadius: 3 },
        data: rows.map((r, i) => ({ name: r.name, value: r.salary, growth: r.growth, itemStyle: { color: colors[i] } }))
      }]
    };
  };

  window.CHART_COLORS = C;
  window.CHART_BUILDERS = builders;
})();
