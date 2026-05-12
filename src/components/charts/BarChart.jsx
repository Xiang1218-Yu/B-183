import React, { useMemo } from 'react';
import BaseChart from './BaseChart';
import ChartManager from './ChartManager';

/**
 * BarChart - 柱状图组件
 * 
 * 功能特点：
 * 1. 专门用于展示报价分布数据
 * 2. 支持单系列和多系列数据展示
 * 3. 支持横向和纵向柱状图切换
 * 4. 支持堆叠模式
 * 5. 可复用组件，基于 BaseChart
 * 
 * @component
 * @param {string} id - 图表唯一标识
 * @param {Array} data - 数据数组 [{name: string, value: number}] 或 多系列 [{name: string, data: []}]
 * @param {Array} categories - X轴类别数组
 * @param {string} title - 图表标题
 * @param {string} xAxisName - X轴名称
 * @param {string} yAxisName - Y轴名称
 * @param {boolean} horizontal - 是否横向柱状图
 * @param {boolean} stack - 是否堆叠显示
 * @param {object} style - 容器样式
 * @param {string} className - 容器类名
 * @param {object} onEvents - 事件处理
 * @param {object} customOption - 自定义 ECharts 配置
 */
const BarChart = ({
  id,
  data = [],
  categories = [],
  title = '报价分布',
  xAxisName = '报价区间',
  yAxisName = '数量',
  horizontal = false,
  stack = false,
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
     * 处理单系列数据格式
     * 输入: [{name: '区间1', value: 100}, {name: '区间2', value: 200}]
     */
    const isSingleSeries = data.length > 0 && !Array.isArray(data[0]?.data);
    
    let series = [];
    
    if (isSingleSeries) {
      /**
       * 单系列数据处理
       */
      series = [{
        name: '报价数量',
        type: 'bar',
        data: data.map(item => item.value),
        itemStyle: {
          borderRadius: [4, 4, 0, 0]
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        ...(stack ? { stack: 'total' } : {})
      }];
    } else {
      /**
       * 多系列数据处理
       * 输入: [{name: '系列1', data: [10, 20, 30]}, {name: '系列2', data: [15, 25, 35]}]
       */
      series = data.map((seriesItem, index) => ({
        name: seriesItem.name,
        type: 'bar',
        data: seriesItem.data,
        itemStyle: {
          borderRadius: horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0],
          color: chartManager.getColor(index)
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        ...(stack ? { stack: 'total' } : {})
      }));
    }

    /**
     * 提取类别数据（如果没有提供 categories，则从 data 中提取）
     */
    const xAxisData = categories.length > 0 
      ? categories 
      : (isSingleSeries ? data.map(item => item.name) : []);

    /**
     * 构建完整的配置项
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
      legend: {
        show: !isSingleSeries,
        top: 40,
        data: isSingleSeries ? [] : data.map(item => item.name)
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        formatter: (params) => {
          let result = `${params[0].name}<br/>`;
          params.forEach(param => {
            result += `${param.marker} ${param.seriesName}: ${param.value}<br/>`;
          });
          return result;
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: isSingleSeries ? 60 : 80,
        containLabel: true
      },
      xAxis: horizontal ? {
        type: 'value',
        name: yAxisName,
        axisLabel: {
          formatter: '{value}'
        }
      } : {
        type: 'category',
        data: xAxisData,
        name: xAxisName,
        axisTick: {
          alignWithLabel: true
        }
      },
      yAxis: horizontal ? {
        type: 'category',
        data: xAxisData,
        name: xAxisName
      } : {
        type: 'value',
        name: yAxisName,
        axisLabel: {
          formatter: '{value}'
        }
      },
      series: series,
      ...customOption
    };
  }, [data, categories, title, xAxisName, yAxisName, horizontal, stack, chartManager, customOption]);

  return (
    <BaseChart
      id={id}
      option={option}
      style={style}
      className={`bar-chart ${className}`}
      onEvents={onEvents}
    />
  );
};

export default BarChart;
