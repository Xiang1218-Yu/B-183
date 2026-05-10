import React, { useMemo } from 'react';
import BaseChart from './BaseChart';

/**
 * 趋势分析图组件：展示得分变化趋势
 *
 * @param {object} props
 * @param {string}  props.chartKey      单例唯一键
 * @param {Array}   props.xData         X 轴，如 ['1月','2月','3月',...]
 * @param {Array<{name:string, data:Array<number>}>} props.seriesList
 *                 多条折线数据，支持多系列对比
 * @param {string}  [props.title]
 * @param {string}  [props.unit]
 * @param {object}  [props.style]
 */
const ScoreTrendChart = ({
  chartKey = 'score_trend_chart',
  xData,
  seriesList,
  title = '得分变化趋势图',
  unit = '分',
  style,
}) => {
  const option = useMemo(
    () => ({
      title: {
        text: title,
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
      },
      legend: {
        data: seriesList.map((s) => s.name),
        top: 30,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: 80,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: xData,
      },
      yAxis: {
        type: 'value',
        name: `得分（${unit}）`,
      },
      series: seriesList.map((s, idx) => ({
        name: s.name,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        data: s.data,
        // 使用基础色板循环
        lineStyle: {
          width: 3,
          color: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de'][idx % 5],
        },
        itemStyle: {
          color: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de'][idx % 5],
        },
        areaStyle: s.areaStyle
          ? {
              opacity: 0.2,
              color: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de'][idx % 5],
            }
          : undefined,
      })),
    }),
    [xData, seriesList, title, unit]
  );

  return <BaseChart chartKey={chartKey} option={option} style={style} />;
};

export default React.memo(ScoreTrendChart);
