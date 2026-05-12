import React, { useMemo } from 'react';
import BaseChart from './BaseChart';
import ChartManager from './ChartManager';

/**
 * RadarChart - 雷达图组件
 * 
 * 功能特点：
 * 1. 专门用于竞争对手报价数据的多维度对比分析
 * 2. 支持多个竞争对手的数据对比展示
 * 3. 支持自定义雷达指示器（维度）
 * 4. 支持填充区域展示
 * 5. 可复用组件，基于 BaseChart
 * 
 * @component
 * @param {string} id - 图表唯一标识
 * @param {Array} indicators - 指示器数组 [{name: string, max?: number}]
 * @param {Array} data - 数据数组 [{name: string, value: [number]}]
 * @param {string} title - 图表标题
 * @param {number} radius - 雷达图半径（可以是百分比或像素值
 * @param {string} center - 雷达图中心位置
 * @param {boolean} areaStyle - 是否显示填充区域
 * @param {object} style - 容器样式
 * @param {string} className - 容器类名
 * @param {object} onEvents - 事件处理
 * @param {object} customOption - 自定义 ECharts 配置
 */
const RadarChart = ({
  id,
  indicators = [],
  data = [],
  title = '竞争对手报价对比',
  radius = '70%',
  center = ['50%', '55%'],
  areaStyle = true,
  style = { height: '400px', width: '100%' },
  className = '',
  onEvents = {},
  customOption = {}
}) => {
  /**
   * 获取 ChartManager 单例实例
   */
  const chartManager = useMemo(() => ChartManager.getInstance(), []);

  /**
   * 生成 ECharts 配置项
   */
  const option = useMemo(() => {
    /**
     * 处理指示器数据，设置默认最大值
     */
    const processedIndicators = indicators.map(item => ({
      name: item.name,
      max: item.max || 100
    }));

    /**
     * 处理系列数据
     */
    const seriesData = data.map((item, index) => ({
      value: item.value,
      name: item.name,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: {
        width: 2,
        color: chartManager.getColor(index)
      },
      itemStyle: {
        color: chartManager.getColor(index)
      },
      areaStyle: areaStyle ? {
        color: chartManager.getColor(index),
        opacity: 0.2
      } : undefined
    }));

    /**
     * 构建完整配置项
     */
    return {
      title: {
        text: title,
        left: 'center',
        top: 10,
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: (params) => {
          let result = `<strong>${params.name}</strong><br/>`;
          params.value.forEach((value, index) => {
            result += `${processedIndicators[index].name}: ${value}<br/>`;
          });
          return result;
        }
      },
      legend: {
        show: data.length > 1,
        bottom: 10,
        left: 'center',
        data: data.map(item => item.name)
      },
      radar: {
        indicator: processedIndicators,
        radius: radius,
        center: center,
        shape: 'polygon',
        splitNumber: 5,
        axisName: {
          color: '#333',
          fontSize: 12,
          fontWeight: 'bold'
        },
        splitLine: {
          lineStyle: {
            color: [
              '#e0e0e0',
              '#d0d0d0',
              '#c0c0c0',
              '#b0b0b0',
              '#a0a0a0'
            ].reverse()
          }
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: [
              'rgba(114, 172, 209, 0.05)',
              'rgba(114, 172, 209, 0.1)',
              'rgba(114, 172, 209, 0.15)',
              'rgba(114, 172, 209, 0.2)',
              'rgba(114, 172, 209, 0.25)'
            ].reverse()
          }
        },
        axisLine: {
          lineStyle: {
            color: '#999'
          }
        }
      },
      series: [
        {
          name: '竞争对手对比',
          type: 'radar',
          data: seriesData,
          emphasis: {
            lineStyle: {
              width: 3
            },
            areaStyle: {
              opacity: 0.4
            }
          }
        }
      ],
      ...customOption
    };
  }, [indicators, data, title, radius, center, areaStyle, chartManager, customOption]);

  return (
    <BaseChart
      id={id}
      option={option}
      style={style}
      className={`radar-chart ${className}`}
      onEvents={onEvents}
    />
  );
};

export default RadarChart;
