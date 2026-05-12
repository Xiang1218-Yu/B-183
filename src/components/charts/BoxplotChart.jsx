import React, { useMemo } from 'react';
import * as echarts from 'echarts';
import BaseChart from './BaseChart';
import ChartManager from './ChartManager';

/**
 * BoxplotChart - 箱线图组件
 * 
 * 功能特点：
 * 1. 专门用于展示报价分布的统计分布
 * 2. 支持多组数据的箱线图展示
 * 3. 自动计算统计数据（最小值、Q1、中位数、Q3、最大值
 * 4. 支持异常值显示
 * 5. 可复用组件，基于 BaseChart
 * 
 * 箱线图数据结构说明：
 * 箱线图使用五个统计量：[最小值, 下四分位数(Q1), 中位数(Q2), 上四分位数(Q3), 最大值]
 * 
 * @component
 * @param {string} id - 图表唯一标识
 * @param {Array} data - 原始数据数组 [[数值1, 数值2, ...] 或 多组 [[组名, [数值数组]]
 * @param {Array} categories - 类别数组（多组数据时使用
 * @param {string} title - 图表标题
 * @param {string} xAxisName - X轴名称
 * @param {string} yAxisName - Y轴名称
 * @param {boolean} horizontal - 是否横向箱线图
 * @param {boolean} showOutliers - 是否显示异常值
 * @param {object} style - 容器样式
 * @param {string} className - 容器类名
 * @param {object} onEvents - 事件处理
 * @param {object} customOption - 自定义 ECharts 配置
 */
const BoxplotChart = ({
  id,
  data = [],
  categories = [],
  title = '报价分布箱线图',
  xAxisName = '组别',
  yAxisName = '报价金额',
  horizontal = false,
  showOutliers = true,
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
   * 计算箱线图统计数据
   * @param {Array} values - 数值数组
   * @returns {Array} [最小值, Q1, 中位数, Q3, 最大值]
   */
  const calculateBoxData = (values) => {
    if (!values || values.length === 0) return [0, 0, 0, 0, 0];
    
    const sorted = [...values].sort((a, b) => a - b);
    const len = sorted.length;
    
    const getQuantile = (sortedData, q) => {
      const pos = (sortedData.length - 1) * q;
      const base = Math.floor(pos);
      const rest = pos - base;
      if (sortedData[base + 1] !== undefined) {
        return sortedData[base] + rest * (sortedData[base + 1] - sortedData[base]);
      } else {
        return sortedData[base];
      }
    };

    const min = sorted[0];
    const q1 = getQuantile(sorted, 0.25);
    const median = getQuantile(sorted, 0.5);
    const q3 = getQuantile(sorted, 0.75);
    const max = sorted[len - 1];

    return [min, q1, median, q3, max];
  };

  /**
   * 检测异常值
   * 使用 1.5 * IQR 规则
   * @param {Array} values - 数值数组
   * @param {Array} boxData - 箱线图统计数据
   * @returns {Array} 异常值数组
   */
  const findOutliers = (values, boxData) => {
    const [, q1, , q3] = boxData;
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;
    
    return values.filter(v => v < lowerBound || v > upperBound);
  };

  /**
   * 处理数据并生成 ECharts 配置
   */
  const option = useMemo(() => {
    /**
     * 判断数据格式
     * 单组数据: [1, 2, 3, 4, 5]
     * 多组数据: [['组别1', [1, 2, 3]], ['组别2', [4, 5, 6]]
     */
    const isMultiGroup = data.length > 0 && Array.isArray(data[0]) && data[0].length === 2;
    
    let boxData = [];
    let outliers = [];
    let xAxisData = [];

    if (isMultiGroup) {
      /**
       * 多组数据处理
       */
      xAxisData = categories.length > 0 ? categories : data.map(item => item[0]);
      
      data.forEach((item, index) => {
        const values = item[1];
        const boxStats = calculateBoxData(values);
        boxData.push(boxStats);
        
        if (showOutliers) {
          const outlierValues = findOutliers(values, boxStats);
          outlierValues.forEach(value => {
            outliers.push([index, value]);
          });
        }
      });
    } else {
      /**
       * 单组数据处理
       */
      xAxisData = categories.length > 0 ? categories : ['报价分布'];
      const boxStats = calculateBoxData(data);
      boxData = [boxStats];
      
      if (showOutliers) {
        const outlierValues = findOutliers(data, boxStats);
        outlierValues.forEach(value => {
          outliers.push([0, value]);
        });
      }
    }

    /**
     * 构建系列配置
     */
    const series = [
      {
        name: '箱线图',
        type: 'boxplot',
        data: boxData,
        itemStyle: {
          color: chartManager.getColor(0),
          borderColor: chartManager.getColor(0),
          borderWidth: 2
        },
        boxWidth: ['50%', '80%'],
        emphasis: {
          itemStyle: {
            borderWidth: 3
          }
        }
      }
    ];

    /**
     * 添加异常值散点
     */
    if (showOutliers && outliers.length > 0) {
      series.push({
        name: '异常值',
        type: 'scatter',
        data: outliers,
        itemStyle: {
          color: '#ee6666'
        },
        symbolSize: 8,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.3)'
          }
        }
      });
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
      tooltip: {
        trigger: 'item',
        formatter: (params) => {
          if (params.seriesType === 'boxplot') {
            const [min, q1, median, q3, max] = params.data;
            return `
              ${params.name}<br/>
              最大值: ${max}<br/>
              上四分位数(Q3): ${q3}<br/>
              中位数: ${median}<br/>
              下四分位数(Q1): ${q1}<br/>
              最小值: ${min}
            `;
          }
          return `${params.name}<br/>异常值: ${params.data[1]}`;
        }
      },
      grid: {
        left: '10%',
        right: '10%',
        bottom: '15%',
        top: 60,
        containLabel: true
      },
      xAxis: horizontal ? {
        type: 'value',
        name: yAxisName,
        splitArea: {
          show: true
        }
      } : {
        type: 'category',
        data: xAxisData,
        name: xAxisName,
        boundaryGap: true,
        splitArea: {
          show: true
        }
      },
      yAxis: horizontal ? {
        type: 'category',
        data: xAxisData,
        name: xAxisName,
        boundaryGap: true
      } : {
        type: 'value',
        name: yAxisName,
        splitArea: {
          show: true
        }
      },
      series: series,
      ...customOption
    };
  }, [data, categories, title, xAxisName, yAxisName, horizontal, showOutliers, chartManager, customOption]);

  return (
    <BaseChart
      id={id}
      option={option}
      style={style}
      className={`boxplot-chart ${className}`}
      onEvents={onEvents}
    />
  );
};

export default BoxplotChart;
