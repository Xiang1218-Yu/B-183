import { useRef, useEffect, useCallback } from "react";
import ChartManager from "./ChartManager";

/**
 * useChart - 可复用的 ECharts 自定义 Hook
 *
 * 封装 ECharts 实例的完整生命周期管理：
 * - 挂载时通过 ChartManager 单例获取/创建实例
 * - 依赖变化时自动更新图表配置
 * - 卸载时自动销毁实例，防止内存泄漏
 * - 自动监听窗口 resize 事件
 *
 * @param {function|object} optionOrFn - ECharts 配置对象 或 返回配置的函数
 * @param {Array} deps - 依赖数组，变化时重新 setOption
 * @returns {{ chartRef: React.RefObject }} 包含 chartRef 的对象，需绑定到 DOM 容器
 *
 * 使用示例：
 *   const { chartRef } = useChart({ title: { text: "示例" } }, [someData]);
 *   return <div ref={chartRef} style={{ width: "100%", height: 400 }} />;
 */
export default function useChart(optionOrFn, deps = []) {
  /* DOM 容器引用 */
  const chartRef = useRef(null);

  /* 缓存 optionOrFn 的引用，避免因函数引用变化触发不必要的更新 */
  const optionFnRef = useRef(optionOrFn);
  optionFnRef.current = optionOrFn;

  /**
   * 获取最终 option 的辅助函数
   * 支持 optionOrFn 为函数或普通对象两种形式
   */
  const getOption = useCallback(() => {
    if (typeof optionFnRef.current === "function") {
      return optionFnRef.current();
    }
    return optionFnRef.current;
  }, []);

  /* 创建/更新图表实例 */
  useEffect(() => {
    const dom = chartRef.current;
    if (!dom) return;

    /* 通过 ChartManager 单例获取或创建实例 */
    const manager = ChartManager.getInstance();
    const instance = manager.getOrCreate(dom, getOption());

    /* 窗口 resize 时自动调整图表尺寸 */
    const handleResize = () => {
      instance.resize();
    };
    window.addEventListener("resize", handleResize);

    /* 清理函数：移除监听并销毁实例 */
    return () => {
      window.removeEventListener("resize", handleResize);
      manager.destroy(dom);
    };
  }, []);

  /* 依赖变化时更新图表配置 */
  useEffect(() => {
    const dom = chartRef.current;
    if (!dom) return;

    const manager = ChartManager.getInstance();
    const option = getOption();
    if (option && Object.keys(option).length > 0) {
      manager.updateOption(dom, option, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { chartRef };
}
