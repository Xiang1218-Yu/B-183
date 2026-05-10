import { useMemo } from "react";
import useChart from "./useChart";

/**
 * PriceBarChart - 报价分布柱状图
 *
 * 功能：
 * - 以柱状图直观展示每个投标人的报价金额
 * - 基准价以标线形式标注，超限价以红色高亮
 * - 有效/无效投标人颜色区分
 *
 * @param {Array} results - 计算结果数组，每项包含 name, price, isValid, reason
 * @param {number} benchmark - 当前基准价
 * @param {number} limitPrice - 最高限价
 */
export default function PriceBarChart({ results, benchmark, limitPrice }) {
  /* 构建柱状图 ECharts 配置 */
  const option = useMemo(() => {
    /* 分离名称和价格数据 */
    const names = results.map((r) => r.name);
    const prices = results.map((r) => parseFloat(r.price));

    /* 根据有效性为每根柱子设置不同颜色 */
    const barColors = results.map((r) => {
      if (!r.isValid) return "#ee6666"; // 无效 — 红色
      if (parseFloat(r.price) === Math.min(...results.filter((x) => x.isValid).map((x) => parseFloat(x.price)))) {
        return "#91cc75"; // 最低价 — 绿色
      }
      return "#5470c6"; // 其他有效 — 蓝色
    });

    return {
      title: {
        text: "报价分布柱状图",
        left: "center",
        textStyle: { fontSize: 15, fontWeight: 600 },
      },
      tooltip: {
        trigger: "axis",
        /* 格式化提示框：显示报价金额和与基准价的偏差 */
        formatter(params) {
          const item = params[0];
          const r = results[item.dataIndex];
          const diff = parseFloat(r.price) - benchmark;
          const pct = benchmark > 0 ? ((diff / benchmark) * 100).toFixed(2) : "—";
          return `<strong>${r.name}</strong><br/>`
            + `报价：¥${parseFloat(r.price).toLocaleString()}<br/>`
            + `偏差：${diff >= 0 ? "+" : ""}${pct}%<br/>`
            + `状态：${r.reason}`;
        },
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: "3%",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: names,
        axisLabel: { fontSize: 11 },
      },
      yAxis: {
        type: "value",
        name: "报价 (元)",
        axisLabel: {
          /* Y 轴刻度格式化为万元 */
          formatter(val) {
            return val >= 10000 ? `${(val / 10000).toFixed(0)}万` : val;
          },
        },
      },
      series: [
        {
          name: "报价",
          type: "bar",
          data: prices.map((val, idx) => ({
            value: val,
            itemStyle: { color: barColors[idx] },
          })),
          barWidth: "45%",
          label: {
            show: true,
            position: "top",
            /* 柱顶标签格式化为万元 */
            formatter(params) {
              return params.value >= 10000
                ? `${(params.value / 10000).toFixed(1)}万`
                : params.value;
            },
            fontSize: 11,
          },
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { type: "dashed" },
            data: [
              /* 基准价标线 */
              {
                yAxis: benchmark,
                name: "基准价",
                lineStyle: { color: "#91cc75", width: 2 },
                label: {
                  formatter: `基准价: ¥${benchmark.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
                  position: "insideEndTop",
                  color: "#91cc75",
                  fontSize: 11,
                },
              },
              /* 限价标线 */
              {
                yAxis: limitPrice,
                name: "限价",
                lineStyle: { color: "#ee6666", width: 2 },
                label: {
                  formatter: `限价: ¥${limitPrice.toLocaleString()}`,
                  position: "insideEndTop",
                  color: "#ee6666",
                  fontSize: 11,
                },
              },
            ],
          },
        },
      ],
    };
  }, [results, benchmark, limitPrice]);

  const { chartRef } = useChart(option, [results, benchmark, limitPrice]);

  return (
    <div
      ref={chartRef}
      style={{ width: "100%", height: 380 }}
    />
  );
}
