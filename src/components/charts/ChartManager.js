/**
 * ChartManager - 图表单例管理类
 * 
 * 功能特点：
 * 1. 单例模式：全局唯一实例，确保图表配置的一致性
 * 2. 主题管理：统一管理图表主题配置
 * 3. 颜色配置：提供统一的配色方案
 * 4. 实例缓存：缓存图表实例，避免重复创建
 * 5. 资源管理：统一的销毁机制，防止内存泄漏
 */
class ChartManager {
  /**
   * 单例实例
   * @private
   * @static
   */
  static _instance = null;

  /**
   * 图表实例缓存
   * @private
   */
  _chartInstances = new Map();

  /**
   * 全局主题配置
   * @private
   */
  _theme = {
    backgroundColor: 'transparent',
    textStyle: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: 12,
      color: '#333'
    }
  };

  /**
   * 默认配色方案
   * @private
   */
  _colorPalette = [
    '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de',
    '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc', '#48b8bd'
  ];

  /**
   * 获取单例实例
   * @returns {ChartManager} ChartManager 单例实例
   */
  static getInstance() {
    if (!ChartManager._instance) {
      ChartManager._instance = new ChartManager();
    }
    return ChartManager._instance;
  }

  /**
   * 私有构造函数，防止外部实例化
   * @private
   */
  constructor() {
    if (ChartManager._instance) {
      throw new Error('请使用 ChartManager.getInstance() 获取单例实例');
    }
  }

  /**
   * 获取颜色调色板
   * @param {number} index - 颜色索引
   * @returns {string} 颜色值
   */
  getColor(index) {
    return this._colorPalette[index % this._colorPalette.length];
  }

  /**
   * 获取完整的颜色调色板
   * @returns {string[]} 颜色数组
   */
  getColorPalette() {
    return [...this._colorPalette];
  }

  /**
   * 设置自定义颜色调色板
   * @param {string[]} colors - 自定义颜色数组
   */
  setColorPalette(colors) {
    if (Array.isArray(colors) && colors.length > 0) {
      this._colorPalette = colors;
    }
  }

  /**
   * 获取全局主题配置
   * @returns {object} 主题配置对象
   */
  getTheme() {
    return { ...this._theme };
  }

  /**
   * 设置全局主题配置
   * @param {object} theme - 主题配置对象
   */
  setTheme(theme) {
    this._theme = { ...this._theme, ...theme };
  }

  /**
   * 注册图表实例
   * @param {string} id - 图表唯一标识
   * @param {object} instance - ECharts 实例
   */
  registerChart(id, instance) {
    this._chartInstances.set(id, instance);
  }

  /**
   * 获取已注册的图表实例
   * @param {string} id - 图表唯一标识
   * @returns {object|null} ECharts 实例或 null
   */
  getChart(id) {
    return this._chartInstances.get(id) || null;
  }

  /**
   * 销毁指定图表实例
   * @param {string} id - 图表唯一标识
   */
  destroyChart(id) {
    const instance = this._chartInstances.get(id);
    if (instance) {
      instance.dispose?.();
      this._chartInstances.delete(id);
    }
  }

  /**
   * 销毁所有图表实例
   */
  destroyAllCharts() {
    this._chartInstances.forEach((instance) => {
      instance.dispose?.();
    });
    this._chartInstances.clear();
  }

  /**
   * 获取已注册的图表数量
   * @returns {number} 图表数量
   */
  getChartCount() {
    return this._chartInstances.size;
  }

  /**
   * 获取所有图表ID
   * @returns {string[]} 图表ID数组
   */
  getAllChartIds() {
    return Array.from(this._chartInstances.keys());
  }

  /**
   * 调整所有图表大小
   */
  resizeAllCharts() {
    this._chartInstances.forEach((instance) => {
      instance.resize?.();
    });
  }

  /**
   * 获取通用基础配置
   * @param {object} options - 自定义配置
   * @returns {object} 合并后的配置
   */
  getBaseOption(options = {}) {
    return {
      backgroundColor: this._theme.backgroundColor,
      textStyle: this._theme.textStyle,
      color: this.getColorPalette(),
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '10%',
        containLabel: true
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      ...options
    };
  }
}

export default ChartManager;
