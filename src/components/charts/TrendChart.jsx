import React, { useMemo } from 'react';
import BaseChart from './BaseChart';
import ChartManager from './ChartManager';

/**
 * TrendChart - 趋势分析图组件
 * 
 * 功能特点：
 * 1. 专门用于展示得分变化趋势
 * 2. 支持单系列和多系列趋势线展示
 * 3. 支持平滑曲线和折线两种展示方式
 * 4. 支持数据区域填充（面积图效果
 * 5. 支持标记点和标记线
 * 6. 可复用组件，基于 BaseChart
 * 
 * @component
 * @param {string} id - 图表唯一标识
 * @param {Array} data - 数据数组 [{name: string, value: number}] 或 多系列 [{name: string, data: []}]
 * @param {Array} categories - X轴时间/类别数组
 * @param {string} title - 图表标题
 * @param {string} xAxisName - X轴名称
 * @param {string} yAxisName - Y轴名称
 * @param {boolean} smooth - 是否使用平滑曲线
 * @param {boolean} areaStyle - 是否显示填充区域
 * @param {boolean} showMarkPoint - 是否显示标记点（最大值、最小值
 * @param {boolean} showMarkLine - 是否显示标记线（平均值）
 * @param {object} style - 容器样式
 * @param {string} className - 容器类名
 * @param {object} onEvents - 事件处理
 * @param {object} customOption - 自定义 ECharts 配置
 */
const TrendChart = ({
  id,
  data = [],
  categories = [],
  title = '得分变化趋势',
  xAxisName = '时间',
  yAxisName = '得分',
  smooth = true,
  areaStyle = false,
  showMarkPoint = true,
  showMarkLine = true,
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
     * 判断数据格式
     * 单系列数据: [{name: '1月', value: 80}, {name: '2月', value: 85}]
     * 多系列数据: [{name: '系列1', data: [80, 85, 90]}, {name: '系列2', data: [75, 80, 85]}]
     */
    const isSingleSeries = data.length > 0 && !Array.isArray(data[0]?.data);
    
    let series = [];
    let xAxisData = [];

    if (isSingleSeries) {
      /**
       * 单系列数据处理
       */
      xAxisData = categories.length > 0 ? categories : data.map(item => item.name);
      
      series = [{
        name: '得分',
        type: 'line',
        data: data.map(item => item.value),
        smooth: smooth,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: {
          width: 3,
          color: chartManager.getColor(0)
        },
        itemStyle: {
          color: chartManager.getColor(0)
        },
        ...(areaStyle ? {
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: chartManager.getColor(0) + '80' },
                { offset: 1, color: chartManager.getColor(0) + '10' }
              ]
            }
          }
        } : {}),
        ...(showMarkPoint ? {
          markPoint: {
            data: [
              { type: 'max', name: '最大值' },
              { type: 'min', name: '最小值' }
            ]
          }
        } : {}),
        ...(showMarkLine ? {
          markLine: {
            data: [
              { type: 'average', name: '平均值' }
            ]
          }
        } : {})
      }];
    } else {
      /**
       * 多系列数据处理
       */
      xAxisData = categories.length > 0 ? categories : [];
      
      series = data.map((seriesItem, index) => ({
        name: seriesItem.name,
        type: 'line',
        data: seriesItem.data,
        smooth: smooth,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: {
          width: 2,
          color: chartManager.getColor(index)
        },
        itemStyle: {
          color: chartManager.getColor(index)
        },
        ...(areaStyle ? {
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: chartManager.getColor(index) + '60' },
                { offset: 1, color: chartManager.getColor(index) + '05' }
              ]
            }
          }
        } : {}),
        ...(showMarkPoint && index === 0 ? {
          markPoint: {
            data: [
              { type: 'max', name: '最大值' },
              { type: 'min', name: '最小值' }
            ]
          }
        } : {}),
        ...(showMarkLine && index === 0 ? {
          markLine: {
            data: [
              { type: 'average', name: '平均值' }
            ]
          }
        } : {})
      }));
    }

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
      legend: {
        show: !isSingleSeries,
        top: 40,
        data: isSingleSeries ? [] : data.map(item => item.name)
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985'
          }
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: isSingleSeries ? 60 : 80,
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: xAxisData,
        name: xAxisName,
        axisLine: {
          lineStyle: {
            color: '#999'
          }
        },
        axisLabel: {
          color: '#666'
        }
      },
      yAxis: {
        type: 'value',
        name: yAxisName,
        axisLine: {
          lineStyle: {
            color: '#999'
          }
        },
        axisLabel: {
          color: '#666'
        },
        splitLine: {
          lineStyle: {
            type: 'dashed',
            color: '#e0e0e0'
          }
        }
      },
      series: series,
      ...customOption
    };
  }, [data, categories, title, xAxisName, yAxisName, smooth, areaStyle, showMarkPoint, showMarkLine, chartManager, customOption]);

  return (
    <BaseChart
      id={id}
      option={option}
      style={style}
      className={`trend-chart ${className}`}
      onEvents={onEvents}
    />
  );
};

export default TrendChart;
