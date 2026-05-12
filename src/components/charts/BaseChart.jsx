import React, { useEffect, useRef, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import ChartManager from './ChartManager';

/**
 * BaseChart - 基础可复用图表组件
 * 
 * 功能特点：
 * 1. 基于 ECharts 封装，提供统一的图表渲染能力
 * 2. 自动响应式：自动响应窗口大小变化
 * 3. 自动注册和销毁：组件挂载时注册，卸载时销毁
 * 4. 支持自定义配置和事件处理
 * 5. 集成 ChartManager 统一管理
 * 
 * @component
 * @param {string} id - 图表唯一标识（可选，默认自动生成
 * @param {object} option - ECharts 配置项
 * @param {object} style - 容器样式
 * @param {string} className - 容器类名
 * @param {object} onEvents - 事件处理函数对象
 * @param {boolean} notMerge - 是否不合并配置
 * @param {boolean} lazyUpdate - 是否懒更新
 * @param {string} theme - 主题名称
 * @param {object} opts - ECharts 初始化参数
 */
const BaseChart = ({
  id,
  option = {},
  style = { height: '400px', width: '100%' },
  className = '',
  onEvents = {},
  notMerge = false,
  lazyUpdate = false,
  theme = null,
  opts = {},
  children
}) => {
  /**
   * 图表实例引用
   */
  const chartRef = useRef(null);

  /**
   * ChartManager 单例实例
   */
  const chartManager = useMemo(() => ChartManager.getInstance(), []);

  /**
   * 生成唯一图表ID
   */
  const chartId = useMemo(() => {
    return id || `chart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }, [id]);

  /**
   * 合并基础配置和用户配置
   */
  const mergedOption = useMemo(() => {
    return chartManager.getBaseOption(option);
  }, [option, chartManager]);

  /**
   * 组件挂载时：注册图表实例并监听窗口大小变化
   */
  useEffect(() => {
    /**
     * 处理窗口大小变化
     */
    const handleResize = () => {
      chartRef.current?.getEchartsInstance?.()?.resize?.();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  /**
   * 图表实例准备好后的回调
   * @param {object} echart - ECharts 实例
   */
  const onChartReady = (echart) => {
    chartManager.registerChart(chartId, echart);
  };

  /**
   * 组件卸载时：销毁图表实例
   */
  useEffect(() => {
    return () => {
      chartManager.destroyChart(chartId);
    };
  }, [chartId, chartManager]);

  return (
    <div
      className={`chart-container ${className}`}
      style={style}
      data-chart-id={chartId}
    >
      <ReactECharts
        ref={chartRef}
        option={mergedOption}
        style={{ height: '100%', width: '100%' }}
        onEvents={onEvents}
        notMerge={notMerge}
        lazyUpdate={lazyUpdate}
        theme={theme}
        opts={opts}
        onChartReady={onChartReady}
      />
      {children}
    </div>
  );
};

export default BaseChart;
