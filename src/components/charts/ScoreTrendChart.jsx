import { useMemo } from "react";
import useChart from "./useChart";

/**
 * ScoreTrendChart - 得分变化趋势图
 *
 * 功能：
 * - 双 Y 轴趋势图：左轴为报价，右轴为得分
 * - X 轴按排名顺序排列投标人
 * - 折线 + 面积展示得分变化趋势
 * - 标注基准价参考线
 *
 * @param {Array} results - 计算结果数组（已按得分降序排列）
 * @param {number} benchmark - 当前基准价
 */
export default function ScoreTrendChart({ results, benchmark }) {
  const option = useMemo(() => {
    /* 仅取有效投标人，按排名顺序排列 */
    const validResults = results.filter((r) => r.isValid);
    const names = validResults.map((r) => r.name);
    const scores = validResults.map((r) => parseFloat(r.score));
    const prices = validResults.map((r) => parseFloat(r.price));

    return {
      title: {
        text: "得分变化趋势图",
        left: "center",
        textStyle: { fontSize: 15, fontWeight: 600 },
      },
      tooltip: {
        trigger: "axis",
        /* 格式化提示框：同时展示报价和得分 */
        formatter(params) {
          const idx = params[0].dataIndex;
          const r = validResults[idx];
          let html = `<strong>${r.name}</strong><br/>`;
          params.forEach((p) => {
            if (p.seriesName === "得分") {
              html += `${p.marker} ${p.seriesName}：${p.value}<br/>`;
            } else {
              html += `${p.marker} ${p.seriesName}：¥${p.value.toLocaleString()}<br/>`;
            }
          });
          html += `偏差：${r.deviation}%`;
          return html;
        },
      },
      legend: {
        data: ["报价", "得分"],
        top: 30,
      },
      grid: {
        left: "4%",
        right: "4%",
        bottom: "3%",
        top: "20%",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: names,
        axisLabel: { fontSize: 11 },
        boundaryGap: true,
      },
      yAxis: [
        {
          /* 左 Y 轴 — 报价 */
          type: "value",
          name: "报价 (元)",
          position: "left",
          axisLabel: {
            formatter(val) {
              return val >= 10000 ? `${(val / 10000).toFixed(0)}万` : val;
            },
          },
          splitLine: { show: false },
        },
        {
          /* 右 Y 轴 — 得分 */
          type: "value",
          name: "得分",
          position: "right",
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: "报价",
          type: "bar",
          yAxisIndex: 0,
          data: prices,
          barWidth: "30%",
          itemStyle: {
            color: "rgba(84, 112, 198, 0.4)",
            borderRadius: [4, 4, 0, 0],
          },
          /* 基准价标线 */
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { type: "dashed", color: "#91cc75" },
            data: [
              {
                yAxis: benchmark,
                name: "基准价",
                label: {
                  formatter: `基准价`,
                  position: "insideEndTop",
                  color: "#91cc75",
                  fontSize: 11,
                },
              },
            ],
          },
        },
        {
          name: "得分",
          type: "line",
          yAxisIndex: 1,
          data: scores,
          smooth: true,
          symbol: "circle",
          symbolSize: 8,
          lineStyle: { width: 3, color: "#ee6666" },
          itemStyle: { color: "#ee6666" },
          areaStyle: {
            /* 渐变面积填充 */
            color: {
              type: "linear",
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: "rgba(238, 102, 102, 0.3)" },
                { offset: 1, color: "rgba(238, 102, 102, 0.02)" },
              ],
            },
          },
          label: {
            show: true,
            position: "top",
            formatter: "{c}",
            fontSize: 11,
            color: "#ee6666",
            fontWeight: "bold",
          },
        },
      ],
    };
  }, [results, benchmark]);

  const { chartRef } = useChart(option, [results, benchmark]);

  return (
    <div
      ref={chartRef}
      style={{ width: "100%", height: 400 }}
    />
  );
}
