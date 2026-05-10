import * as echarts from "echarts";

/**
 * ChartManager - ECharts 实例管理器（单例模式）
 *
 * 核心职责：
 * 1. 保证同一 DOM 容器只创建一个 ECharts 实例，避免内存泄漏
 * 2. 统一管理所有图表实例的生命周期（创建、获取、销毁）
 * 3. 提供全局配置默认值，保证图表风格一致
 *
 * 使用方式：
 *   const manager = ChartManager.getInstance();
 *   const chart = manager.getOrCreate(domEl, option);
 */
class ChartManager {
  /** 单例静态引用 */
  static #instance = null;

  /** 存储 ECharts 实例的映射表：domElement -> echartsInstance */
  #instances = new Map();

  /** 全局默认主题配置 */
  #defaultTheme = {
    color: [
      "#5470c6",
      "#91cc75",
      "#fac858",
      "#ee6666",
      "#73c0de",
      "#3ba272",
      "#fc8452",
      "#9a60b4",
    ],
    textStyle: {
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    },
  };

  /**
   * 私有构造函数 — 外部不可直接 new，必须通过 getInstance() 获取
   */
  constructor() {
    if (ChartManager.#instance) {
      throw new Error(
        "ChartManager 是单例，请使用 ChartManager.getInstance() 获取实例"
      );
    }
  }

  /**
   * 获取 ChartManager 单例
   * @returns {ChartManager} 唯一的 ChartManager 实例
   */
  static getInstance() {
    if (!ChartManager.#instance) {
      ChartManager.#instance = new ChartManager();
    }
    return ChartManager.#instance;
  }

  /**
   * 获取或创建 ECharts 实例
   * - 如果目标 DOM 已绑定实例，则直接返回并更新配置
   * - 如果未绑定，则创建新实例
   *
   * @param {HTMLElement} dom - 图表挂载的 DOM 容器
   * @param {object} option - ECharts 配置项
   * @returns {import("echarts").EChartsType} ECharts 实例
   */
  getOrCreate(dom, option = {}) {
    /* 尝试从 ECharts 自身缓存中取已有实例 */
    let instance = echarts.getInstanceByDom(dom);

    if (!instance) {
      /* 创建新实例，传入全局默认主题 */
      instance = echarts.init(dom, this.#defaultTheme, {
        renderer: "canvas",
      });
      /* 记录到映射表 */
      this.#instances.set(dom, instance);
    }

    /* 如果提供了配置项则立即更新 */
    if (Object.keys(option).length > 0) {
      instance.setOption(option, { notMerge: false });
    }

    return instance;
  }

  /**
   * 仅更新已有实例的配置（不创建新实例）
   *
   * @param {HTMLElement} dom - 图表挂载的 DOM 容器
   * @param {object} option - 新的 ECharts 配置项
   * @param {boolean} notMerge - 是否不合并，直接替换（默认 false 合并）
   */
  updateOption(dom, option, notMerge = false) {
    const instance = this.#instances.get(dom);
    if (instance) {
      instance.setOption(option, { notMerge });
    }
  }

  /**
   * 销毁指定 DOM 对应的 ECharts 实例，释放内存
   *
   * @param {HTMLElement} dom - 图表挂载的 DOM 容器
   */
  destroy(dom) {
    const instance = this.#instances.get(dom);
    if (instance) {
      instance.dispose();
      this.#instances.delete(dom);
    }
  }

  /**
   * 销毁所有已管理的 ECharts 实例
   * 通常在应用卸载时调用
   */
  destroyAll() {
    this.#instances.forEach((instance) => instance.dispose());
    this.#instances.clear();
  }

  /**
   * 对所有图表执行 resize（窗口大小变化时调用）
   */
  resizeAll() {
    this.#instances.forEach((instance) => {
      try {
        instance.resize();
      } catch {
        /* 忽略已销毁实例的 resize 错误 */
      }
    });
  }

  /**
   * 获取当前管理的实例数量（用于调试）
   * @returns {number}
   */
  get size() {
    return this.#instances.size;
  }
}

export default ChartManager;
