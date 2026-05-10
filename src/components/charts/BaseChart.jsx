import React, { useEffect, useRef, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';

/**
 * 单例图表工厂（BaseChart）
 * 通过闭包维护实例注册表，确保同一 chartKey 在全局仅渲染一份 ECharts 实例。
 * 组件本身可复用（可传入不同的 option/style/key），当 chartKey 已存在时使用已缓存实例的配置。
 */
const instanceRegistry = new Map();

/**
 * 注册或获取已存在的单例图表配置
 * @param {string} chartKey  唯一图表键
 * @param {object} option    ECharts option
 * @returns {object}         注册后的 option
 */
const getOrRegisterInstance = (chartKey, option) => {
  if (!instanceRegistry.has(chartKey)) {
    instanceRegistry.set(chartKey, { option });
  }
  return instanceRegistry.get(chartKey).option;
};

/**
 * 清除单例注册（用于测试或重置场景）
 * @param {string} chartKey
 */
export const clearChartInstance = (chartKey) => {
  instanceRegistry.delete(chartKey);
};

/**
 * 基础图表组件（可复用 + 单例注册表）
 * @param {object} props
 * @param {string}  props.chartKey  图表唯一标识（单例键），不传则退化为普通实例
 * @param {object}  props.option    ECharts option
 * @param {object}  [props.style]   容器样式
 * @param {string}  [props.className]
 * @param {string}  [props.theme]
 * @param {boolean} [props.notMerge]
 * @param {boolean} [props.lazyUpdate]
 */
const BaseChart = ({
  chartKey,
  option,
  style = { width: '100%', height: 400 },
  className = '',
  theme,
  notMerge = false,
  lazyUpdate = false,
  onEvents = {},
}) => {
  const chartRef = useRef(null);

  // 单例注册：若提供 chartKey 则使用注册表中的 option（首次注册时写入）
  const effectiveOption = chartKey
    ? getOrRegisterInstance(chartKey, option)
    : option;

  // 组件卸载时清理（可选，保留缓存以实现跨组件复用）
  useEffect(() => {
    return () => {
      // 如需跨页面复用，可保留 registry；若需严格销毁，可在此调用 clearChartInstance
    };
  }, []);

  // 暴露 ECharts 实例回调
  const onChartReady = useCallback((echartsInstance) => {
    chartRef.current = echartsInstance;
  }, []);

  return (
    <div className={className} style={style}>
      <ReactECharts
        option={effectiveOption}
        style={{ width: '100%', height: '100%' }}
        theme={theme}
        notMerge={notMerge}
        lazyUpdate={lazyUpdate}
        onChartReady={onChartReady}
        onEvents={onEvents}
      />
    </div>
  );
};

export default React.memo(BaseChart);
