import { useMemo } from "react";
import useChart from "./useChart";

/**
 * CompetitorRadarChart - 竞争对手报价雷达图
 *
 * 功能：
 * - 多维度雷达图对比竞争对手的报价特征
 * - 维度包括：报价合理性、价格竞争力、得分、偏差控制、性价比
 * - 所有维度归一化到 0~100 分值便于直观对比
 *
 * 维度计算逻辑：
 * - 报价合理性：报价越接近基准价越高（100 - |偏差%| * 系数，下限 0）
 * - 价格竞争力：报价越低分值越高（相对最低价的比例）
 * - 得分：直接取计算得分
 * - 偏差控制：偏差越小分值越高（100 - |偏差%| * 10，下限 0）
 * - 性价比：得分与报价合理性加权平均
 *
 * @param {Array} results - 计算结果数组
 * @param {number} benchmark - 当前基准价
 * @param {number} maxScore - 满分分值
 */
export default function CompetitorRadarChart({ results, benchmark, maxScore }) {
  const option = useMemo(() => {
    const validResults = results.filter((r) => r.isValid);

    if (validResults.length === 0) {
      return {
        title: {
          text: "竞争对手报价雷达图",
          subtext: "暂无有效投标数据",
          left: "center",
          top: "center",
          textStyle: { fontSize: 15, fontWeight: 600 },
          subtextStyle: { fontSize: 12, color: "#999" },
        },
      };
    }

    /* 找出最低有效报价，用于价格竞争力维度计算 */
    const minPrice = Math.min(...validResults.map((r) => parseFloat(r.price)));

    /* 雷达图维度定义 */
    const indicator = [
      { name: "报价合理性", max: 100 },
      { name: "价格竞争力", max: 100 },
      { name: "得分", max: maxScore || 100 },
      { name: "偏差控制", max: 100 },
      { name: "性价比", max: 100 },
    ];

    /* 为每个有效投标人计算各维度值 */
    const seriesData = validResults.map((r, idx) => {
      const price = parseFloat(r.price);
      const deviation = parseFloat(r.deviation);
      const score = parseFloat(r.score);

      /* 报价合理性：偏差越小分值越高 */
      const reasonability = Math.max(0, 100 - deviation * 5);

      /* 价格竞争力：报价越低分值越高，以最低价为 100 */
      const competitiveness = minPrice > 0 ? (minPrice / price) * 100 : 0;

      /* 偏差控制：偏差越小分值越高 */
      const deviationControl = Math.max(0, 100 - deviation * 10);

      /* 性价比：得分和报价合理性的加权平均 */
      const costEffectiveness = reasonability * 0.4 + score * 0.6;

      return {
        value: [
          Math.round(reasonability),
          Math.round(competitiveness),
          Math.round(score),
          Math.round(deviationControl),
          Math.round(costEffectiveness),
        ],
        name: r.name,
      };
    });

    /* 颜色列表，确保各投标人颜色可区分 */
    const colors = [
      "#5470c6", "#91cc75", "#fac858", "#ee6666",
      "#73c0de", "#3ba272", "#fc8452", "#9a60b4",
    ];

    return {
      title: {
        text: "竞争对手报价雷达图",
        left: "center",
        textStyle: { fontSize: 15, fontWeight: 600 },
      },
      tooltip: {
        trigger: "item",
      },
      legend: {
        data: validResults.map((r) => r.name),
        top: 30,
        type: "scroll",
      },
      radar: {
        indicator,
        center: ["50%", "58%"],
        radius: "60%",
        shape: "polygon",
        splitNumber: 5,
        axisName: {
          color: "#666",
          fontSize: 11,
        },
        splitArea: {
          areaStyle: {
            color: ["rgba(84, 112, 198, 0.05)", "rgba(84, 112, 198, 0.1)"],
          },
        },
      },
      series: [
        {
          type: "radar",
          data: seriesData.map((item, idx) => ({
            ...item,
            lineStyle: { width: 2, color: colors[idx % colors.length] },
            itemStyle: { color: colors[idx % colors.length] },
            areaStyle: {
              color: colors[idx % colors.length],
              opacity: 0.15,
            },
          })),
          emphasis: {
            lineStyle: { width: 3 },
          },
        },
      ],
    };
  }, [results, benchmark, maxScore]);

  const { chartRef } = useChart(option, [results, benchmark, maxScore]);

  return (
    <div
      ref={chartRef}
      style={{ width: "100%", height: 420 }}
    />
  );
}
