import React, { useMemo } from 'react';
import BaseChart from './BaseChart';

/**
 * 雷达图组件：对竞争对手报价数据进行可视化
 *
 * @param {object} props
 * @param {string} props.chartKey          单例唯一键
 * @param {Array<{name:string, max:number}>} props.indicators
 *                 雷达图指标，如 [{name:'价格',max:100}, {name:'质量',max:100}, ...]
 * @param {Array<{name:string, value:Array<number>}>} props.seriesList
 *                 多组数据（每个竞争对手一组）
 * @param {string} [props.title]
 * @param {object} [props.style]
 */
const CompetitorRadarChart = ({
  chartKey = 'competitor_radar_chart',
  indicators,
  seriesList,
  title = '竞争对手对比雷达图',
  style,
}) => {
  const option = useMemo(
    () => ({
      title: {
        text: title,
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
      },
      legend: {
        data: seriesList.map((s) => s.name),
        top: 30,
      },
      radar: {
        indicator: indicators,
        center: ['50%', '55%'],
        radius: '65%',
        startAngle: 90,
        splitNumber: 5,
        axisName: {
          color: '#333',
        },
        splitArea: {
          areaStyle: {
            color: ['rgba(84,112,198,0.05)', 'rgba(84,112,198,0.1)'],
          },
        },
      },
      series: [
        {
          type: 'radar',
          data: seriesList.map((s, idx) => ({
            name: s.name,
            value: s.value,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: {
              width: 2,
              color: ['#5470c6', '#ee6666', '#91cc75', '#fac858', '#73c0de'][idx % 5],
            },
            areaStyle: {
              opacity: 0.25,
              color: ['#5470c6', '#ee6666', '#91cc75', '#fac858', '#73c0de'][idx % 5],
            },
          })),
        },
      ],
    }),
    [indicators, seriesList, title]
  );

  return <BaseChart chartKey={chartKey} option={option} style={style} />;
};

export default React.memo(CompetitorRadarChart);
