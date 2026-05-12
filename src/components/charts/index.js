/**
 * 图表组件统一导出文件
 * 
 * 说明：
 * 1. ChartManager: 图表单例管理类，负责全局图表实例管理、主题配置、颜色管理等
 * 2. BaseChart: 基础可复用图表组件，封装了 ECharts 的基础功能
 * 3. BarChart: 柱状图组件，用于展示报价分布
 * 4. BoxplotChart: 箱线图组件，用于展示报价统计分布
 * 5. TrendChart: 趋势分析图组件，用于展示得分变化趋势
 * 6. RadarChart: 雷达图组件，用于竞争对手报价对比
 */

export { default as ChartManager } from './ChartManager';
export { default as BaseChart } from './BaseChart';
export { default as BarChart } from './BarChart';
export { default as BoxplotChart } from './BoxplotChart';
export { default as TrendChart } from './TrendChart';
export { default as RadarChart } from './RadarChart';
