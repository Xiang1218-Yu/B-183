import React, { useMemo } from 'react';
import * as echarts from 'echarts';
import BaseChart from './BaseChart';

/**
 * 箱线图组件：展示报价分布的五数统计（最小值、Q1、中位数、Q3、最大值）
 *
 * 数据结构：
 * @param {object} props
 * @param {string} props.chartKey           单例唯一键
 * @param {Array}  props.categories         类别数组，如 ['A产品','B产品','C产品']
 * @param {Array<Array<number>>} props.boxData
 *                 每个类别对应的五数数组 [min, Q1, median, Q3, max]
 *                 例如：[[10,20,30,40,60], [15,25,35,50,70]]
 * @param {Array<Array<number>>} [props.outliers]
 *                 异常点数组，与 categories 一一对应，可为空
 * @param {string} [props.title]
 * @param {string} [props.unit]
 * @param {object} [props.style]
 */
const QuoteBoxChart = ({
  chartKey = 'quote_box_chart',
  categories,
  boxData,
  outliers = [],
  title = '报价分布箱线图',
  unit = '万',
  style,
}) => {
  const option = useMemo(() => {
    // 将 outliers 整理成 ECharts 所需的散点格式 [xIndex, value]
    const scatterData = [];
    if (Array.isArray(outliers)) {
      outliers.forEach((group, xIdx) => {
        if (Array.isArray(group)) {
          group.forEach((val) => scatterData.push([xIdx, val]));
        }
      });
    }

    return {
      title: {
        text: title,
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
        formatter: (params) => {
          if (params.seriesType === 'boxplot') {
            const [min, q1, median, q3, max] = params.value;
            return `${params.name}<br/>
              最小值：${min} ${unit}<br/>
              Q1：${q1} ${unit}<br/>
              中位数：${median} ${unit}<br/>
              Q3：${q3} ${unit}<br/>
              最大值：${max} ${unit}`;
          }
          return `${params.name}<br/>异常值：${params.value[1]} ${unit}`;
        },
      },
      grid: {
        left: '10%',
        right: '10%',
        bottom: '15%',
      },
      xAxis: {
        type: 'category',
        data: categories,
        boundaryGap: true,
        nameGap: 30,
        splitArea: { show: false },
        splitLine: { show: false },
      },
      yAxis: {
        type: 'value',
        name: `报价（${unit}）`,
        splitArea: { show: true },
      },
      series: [
        {
          name: '报价分布',
          type: 'boxplot',
          data: boxData,
          itemStyle: {
            borderColor: '#5470c6',
            color: '#91cc75',
          },
        },
        {
          name: '异常值',
          type: 'scatter',
          data: scatterData,
          itemStyle: { color: '#d9534f' },
        },
      ],
    };
  }, [categories, boxData, outliers, title, unit]);

  // 显式注册 boxplot 扩展（echarts 5+ 默认已内置，保留以兼容老版本）
  if (typeof echarts !== 'undefined' && echarts.registerTransform) {
    // 如有需要可在此引入 ecStat 扩展
  }

  return <BaseChart chartKey={chartKey} option={option} style={style} />;
};

export default React.memo(QuoteBoxChart);
