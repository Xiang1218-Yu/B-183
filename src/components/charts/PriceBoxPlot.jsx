import { useMemo } from "react";
import useChart from "./useChart";

/**
 * PriceBoxPlot - 报价分布箱线图
 *
 * 功能：
 * - 使用箱线图（Boxplot）展示报价的统计分布
 * - 包含：最小值、Q1、中位数、Q3、最大值
 * - 叠加散点图显示各投标人实际报价位置
 *
 * ECharts 箱线图数据格式要求：[min, Q1, median, Q3, max]
 *
 * @param {Array} results - 计算结果数组
 * @param {number} benchmark - 当前基准价
 */
export default function PriceBoxPlot({ results, benchmark }) {
  const option = useMemo(() => {
    /* 仅取有效投标人的报价进行统计 */
    const validPrices = results
      .filter((r) => r.isValid)
      .map((r) => parseFloat(r.price));

    /* 有效数据不足时展示空状态 */
    if (validPrices.length < 2) {
      return {
        title: {
          text: "报价分布箱线图",
          subtext: "至少需要 2 个有效报价才能生成箱线图",
          left: "center",
          top: "center",
          textStyle: { fontSize: 15, fontWeight: 600 },
          subtextStyle: { fontSize: 12, color: "#999" },
        },
      };
    }

    /* 计算五数概括（Five-Number Summary） */
    const sorted = [...validPrices].sort((a, b) => a - b);
    const min = sorted[0];
    const max = sorted[sorted.length - 1];

    /* 计算四分位数（使用线性插值法） */
    const quantile = (arr, q) => {
      const pos = (arr.length - 1) * q;
      const base = Math.floor(pos);
      const rest = pos - base;
      if (arr[base + 1] !== undefined) {
        return arr[base] + rest * (arr[base + 1] - arr[base]);
      }
      return arr[base];
    };

    const q1 = quantile(sorted, 0.25);
    const median = quantile(sorted, 0.5);
    const q3 = quantile(sorted, 0.75);

    /* ECharts 箱线图数据格式：[min, Q1, median, Q3, max] */
    const boxData = [[min, q1, median, q3, max]];

    /* 散点数据：每个有效投标人的实际报价，用于叠加展示 */
    const scatterData = results
      .filter((r) => r.isValid)
      .map((r, idx) => ({
        value: [0, parseFloat(r.price)],  // [categoryIndex, price]
        name: r.name,
      }));

    return {
      title: {
        text: "报价分布箱线图",
        left: "center",
        textStyle: { fontSize: 15, fontWeight: 600 },
      },
      tooltip: {
        trigger: "item",
        /* 自定义提示框内容 */
        formatter(params) {
          if (params.seriesType === "boxplot") {
            const d = params.data;
            return `<strong>报价统计</strong><br/>`
              + `最小值：¥${d[1]?.toLocaleString() ?? "—"}<br/>`
              + `Q1：¥${d[2]?.toLocaleString() ?? "—"}<br/>`
              + `中位数：¥${d[3]?.toLocaleString() ?? "—"}<br/>`
              + `Q3：¥${d[4]?.toLocaleString() ?? "—"}<br/>`
              + `最大值：¥${d[5]?.toLocaleString() ?? "—"}`;
          }
          /* 散点提示 */
          return `<strong>${params.name}</strong><br/>报价：¥${params.value[1].toLocaleString()}`;
        },
      },
      grid: {
        left: "10%",
        right: "10%",
        bottom: "10%",
        top: "15%",
      },
      xAxis: {
        type: "category",
        data: ["报价分布"],
        boundaryGap: true,
        splitArea: { show: false },
      },
      yAxis: {
        type: "value",
        name: "报价 (元)",
        axisLabel: {
          formatter(val) {
            return val >= 10000 ? `${(val / 10000).toFixed(0)}万` : val;
          },
        },
      },
      series: [
        {
          name: "箱线图",
          type: "boxplot",
          data: boxData,
          itemStyle: {
            color: "rgba(84, 112, 198, 0.15)",
            borderColor: "#5470c6",
            borderWidth: 2,
          },
        },
        {
          name: "投标人报价",
          type: "scatter",
          data: scatterData,
          symbolSize: 10,
          itemStyle: { color: "#ee6666" },
          /* 右侧图例标注 */
          emphasis: { focus: "series" },
        },
      ],
    };
  }, [results, benchmark]);

  const { chartRef } = useChart(option, [results, benchmark]);

  return (
    <div
      ref={chartRef}
      style={{ width: "100%", height: 380 }}
    />
  );
}
