import React, { useMemo } from 'react';
import BaseChart from './BaseChart';

/**
 * 柱状图组件：展示报价分布
 *
 * 数据结构：
 * @param {object} props
 * @param {string}  props.chartKey    单例唯一键，传入即启用单例模式
 * @param {Array}   props.categories  X 轴类别，如 ['0-10w','10-20w','20-50w','50w+']
 * @param {Array}   props.values      每个区间的报价数量 [12, 25, 18, 5]
 * @param {string}  [props.title]     标题
 * @param {string}  [props.unit]      单位
 * @param {object}  [props.style]
 */
const QuoteBarChart = ({
  chartKey = 'quote_bar_chart',
  categories,
  values,
  title = '报价分布柱状图',
  unit = '笔',
  style,
}) => {
  // 使用 useMemo 缓存 option 以避免不必要的重新渲染
  const option = useMemo(
    () => ({
      title: {
        text: title,
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params) => {
          const p = params[0];
          return `${p.name}<br/>报价数量：<b>${p.value}</b> ${unit}`;
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: categories,
        axisLabel: { interval: 0, rotate: 0 },
      },
      yAxis: {
        type: 'value',
        name: `数量（${unit}）`,
      },
      series: [
        {
          name: '报价数量',
          type: 'bar',
          data: values,
          barMaxWidth: 60,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#5470c6' },
                { offset: 1, color: '#91cc75' },
              ],
            },
            borderRadius: [6, 6, 0, 0],
          },
          label: {
            show: true,
            position: 'top',
            formatter: '{c}',
          },
        },
      ],
    }),
    [categories, values, title, unit]
  );

  return <BaseChart chartKey={chartKey} option={option} style={style} />;
};

export default React.memo(QuoteBarChart);
