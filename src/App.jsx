import { useState, useMemo } from "react";
import "./App.css";
// 引入已封装的图表组件（可复用 + 单例）
import {
  QuoteBarChart,
  QuoteBoxChart,
  ScoreTrendChart,
  CompetitorRadarChart,
} from "./components/charts";

function App() {
  // ====== 配置状态 ======
  const [mode, setMode] = useState("double"); // 'double' | 'single'
  const [limitPrice, setLimitPrice] = useState(1000000);
  const [controlWeight, setControlWeight] = useState(30);
  const [avgWeight, setAvgWeight] = useState(70);
  const [maxScore, setMaxScore] = useState(100);
  const [deductionFactor, setDeductionFactor] = useState(1);

  // ====== 投标人状态 ======
  const [bidders, setBidders] = useState([
    { id: 1, name: "投标人 A", price: 980000 },
    { id: 2, name: "投标人 B", price: 950000 },
    { id: 3, name: "投标人 C", price: 920000 },
    { id: 4, name: "投标人 D", price: 1050000 },
  ]);

  // ====== 增删改投标人 ======
  const addBidder = () => {
    setBidders([
      ...bidders,
      {
        id: Date.now(),
        name: `投标人 ${String.fromCharCode(65 + bidders.length)}`,
        price: 0,
      },
    ]);
  };

  const removeBidder = (id) => {
    setBidders(bidders.filter((b) => b.id !== id));
  };

  const updateBidder = (id, field, value) => {
    setBidders(
      bidders.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  // ====== 计算结果（得分、排名） ======
  const results = useMemo(() => {
    // 1. 识别有效投标
    const validBidders = bidders.filter((b) => {
      const p = parseFloat(b.price);
      return !isNaN(p) && p > 0 && p <= limitPrice;
    });

    const validPrices = validBidders.map((b) => parseFloat(b.price));

    // 2. 计算基准价
    let benchmark = 0;
    let avgPrice = 0;

    if (validPrices.length > 0) {
      if (mode === "single") {
        benchmark = Math.min(...validPrices);
      } else {
        const sum = validPrices.reduce((acc, val) => acc + val, 0);
        avgPrice = sum / validPrices.length;
        benchmark =
          limitPrice * (controlWeight / 100) + avgPrice * (avgWeight / 100);
      }
    }

    // 3. 计算得分
    return bidders
      .map((b) => {
        const p = parseFloat(b.price);

        if (isNaN(p) || p <= 0)
          return {
            ...b,
            isValid: false,
            score: 0,
            deviation: 0,
            reason: "价格无效",
          };
        if (p > limitPrice)
          return {
            ...b,
            isValid: false,
            score: 0,
            deviation: 0,
            reason: "超限价",
          };

        let score = 0;
        let deviation = 0;

        if (benchmark > 0) {
          if (mode === "single") {
            const diff = p - benchmark;
            const ratio = (diff / benchmark) * 100;
            deviation = ratio;
            score = maxScore - ratio * deductionFactor;
          } else {
            const diff = Math.abs(p - benchmark);
            const ratio = (diff / benchmark) * 100;
            deviation = ratio;
            score = maxScore - ratio * deductionFactor;
          }
        }

        return {
          ...b,
          isValid: true,
          score: Math.max(0, score).toFixed(2),
          deviation: deviation.toFixed(2),
          reason: "有效",
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [bidders, mode, limitPrice, controlWeight, avgWeight, maxScore, deductionFactor]);

  const benchmarkDisplay = useMemo(() => {
    const validBidders = bidders.filter((b) => {
      const p = parseFloat(b.price);
      return !isNaN(p) && p > 0 && p <= limitPrice;
    });
    const validPrices = validBidders.map((b) => parseFloat(b.price));
    if (validPrices.length === 0) return { avg: 0, benchmark: 0 };

    let avg = 0;
    let bench = 0;

    if (mode === "single") {
      bench = Math.min(...validPrices);
      avg = validPrices.reduce((a, b) => a + b, 0) / validPrices.length;
    } else {
      avg = validPrices.reduce((a, b) => a + b, 0) / validPrices.length;
      bench = limitPrice * (controlWeight / 100) + avg * (avgWeight / 100);
    }
    return { avg, benchmark: bench };
  }, [bidders, mode, limitPrice, controlWeight, avgWeight]);

  // =====================================================
  // 图表所需数据（从当前投标人数据派生）
  // =====================================================

  // ---- 1. 报价分布柱状图 ----
  // 把报价按区间分组统计
  const barChartData = useMemo(() => {
    const validPrices = bidders
      .map((b) => parseFloat(b.price))
      .filter((p) => !isNaN(p) && p > 0);

    // 以最高限价的 1/4 划分四个区间
    const step = limitPrice / 4;
    const buckets = [0, 0, 0, 0, 0]; // 5 档
    const labels = [];
    for (let i = 0; i < 5; i++) {
      const from = i === 0 ? 0 : i * step;
      const to = (i + 1) * step;
      labels.push(
        i === 4
          ? `${(to / 10000).toFixed(0)}万+`
          : `${(from / 10000).toFixed(0)}-${(to / 10000).toFixed(0)}万`
      );
    }
    validPrices.forEach((p) => {
      const idx = Math.min(4, Math.floor(p / step));
      buckets[idx]++;
    });
    return { categories: labels, values: buckets };
  }, [bidders, limitPrice]);

  // ---- 2. 报价分布箱线图 ----
  // 这里只有一组（当前所有投标人），为展示箱线图特性，我们构造多组模拟数据
  const boxChartData = useMemo(() => {
    // 当前组五数统计
    const prices = bidders
      .map((b) => parseFloat(b.price))
      .filter((p) => !isNaN(p) && p > 0)
      .sort((a, b) => a - b);

    const quantile = (arr, q) => {
      const pos = (arr.length - 1) * q;
      const base = Math.floor(pos);
      const rest = pos - base;
      if (arr[base + 1] !== undefined) {
        return arr[base] + rest * (arr[base + 1] - arr[base]);
      }
      return arr[base];
    };

    const currentGroup =
      prices.length > 0
        ? [
            prices[0],
            quantile(prices, 0.25),
            quantile(prices, 0.5),
            quantile(prices, 0.75),
            prices[prices.length - 1],
          ].map((v) => Math.round(v / 10000))
        : [0, 0, 0, 0, 0];

    // 两组竞品模拟数据（单位：万）
    return {
      categories: ["本次投标", "竞品A历史", "竞品B历史"],
      boxData: [
        currentGroup,
        [85, 89, 93, 97, 102],
        [88, 91, 95, 99, 105],
      ],
      outliers: [],
    };
  }, [bidders]);

  // ---- 3. 得分变化趋势图 ----
  // 展示各投标人近 6 轮模拟得分趋势（含当前轮）
  const trendChartData = useMemo(() => {
    const validResults = results.filter((r) => r.isValid);
    // 模拟历史 5 轮数据
    const historyRounds = ["第1轮", "第2轮", "第3轮", "第4轮", "第5轮", "当前轮"];
    const seriesList = validResults.map((r, idx) => {
      // 随机但可复现的历史得分
      const seed = r.id * 31 + idx;
      const baseScore = parseFloat(r.score);
      const history = Array.from({ length: 5 }, (_, i) => {
        const jitter = ((seed * (i + 1)) % 20) - 10;
        return Math.max(0, Math.min(100, baseScore + jitter));
      });
      return {
        name: r.name,
        data: [...history, baseScore],
        areaStyle: idx === 0,
      };
    });
    return { xData: historyRounds, seriesList };
  }, [results]);

  // ---- 4. 竞争对手雷达图 ----
  // 从得分、报价、偏差等维度进行对比
  const radarChartData = useMemo(() => {
    const validResults = results.filter((r) => r.isValid);
    const indicators = [
      { name: "得分", max: 100 },
      { name: "价格竞争力", max: 100 },
      { name: "偏差控制", max: 100 },
      { name: "历史稳定性", max: 100 },
      { name: "综合评估", max: 100 },
    ];

    const seriesList = validResults.map((r, idx) => {
      const score = parseFloat(r.score);
      const priceRatio = Math.max(
        0,
        100 - ((r.price - limitPrice * 0.8) / (limitPrice * 0.2)) * 100
      );
      const deviationScore = Math.max(0, 100 - parseFloat(r.deviation) * 2);
      const stability = 100 - (idx * 5);
      const overall =
        (score * 0.4 + priceRatio * 0.2 + deviationScore * 0.2 + stability * 0.2);
      return {
        name: r.name,
        value: [
          Math.round(score),
          Math.round(Math.min(100, priceRatio)),
          Math.round(Math.min(100, deviationScore)),
          Math.round(stability),
          Math.round(overall),
        ],
      };
    });

    return { indicators, seriesList };
  }, [results, limitPrice]);

  // =====================================================
  // 渲染
  // =====================================================
  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-800">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="md:flex md:items-center md:justify-between pb-6 border-b border-gray-200">
          <div>
            <h1 className="text-3xl font-bold text-blue-600">
              投标报价模拟计算器
            </h1>
            <p className="text-gray-500 mt-1">
              支持单低与双低模式，实时计算得分 + 多维度可视化
            </p>
          </div>
          <div className="flex gap-2 mt-4 md:mt-0">
            <button
              onClick={() => setMode("single")}
              className={`hover:cursor-pointer px-4 py-2 rounded-lg font-medium transition-colors ${mode === "single" ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-100 border"}`}
            >
              单低模式 (经评审最低价)
            </button>
            <button
              onClick={() => setMode("double")}
              className={`hover:cursor-pointer px-4 py-2 rounded-lg font-medium transition-colors ${mode === "double" ? "bg-indigo-600 text-white" : "bg-white text-gray-600 hover:bg-gray-100 border"}`}
            >
              双低模式 (综合评估法)
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左列：配置 */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
                参数设置
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    最高限价 (元)
                  </label>
                  <input
                    type="number"
                    value={limitPrice}
                    onChange={(e) =>
                      setLimitPrice(parseFloat(e.target.value) || 0)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      满分分值
                    </label>
                    <input
                      type="number"
                      value={maxScore}
                      onChange={(e) =>
                        setMaxScore(parseFloat(e.target.value) || 0)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      扣分系数 (每1%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={deductionFactor}
                      onChange={(e) =>
                        setDeductionFactor(parseFloat(e.target.value) || 0)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                {mode === "double" && (
                  <div className="bg-indigo-50 p-4 rounded-lg space-y-3">
                    <p className="text-xs font-bold text-indigo-800 uppercase tracking-wider">
                      双低权重配置
                    </p>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-indigo-700">限价权重 (K1)</span>
                        <span className="font-mono font-bold text-indigo-900">
                          {controlWeight}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={controlWeight}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setControlWeight(val);
                          setAvgWeight(100 - val);
                        }}
                        className="w-full h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-indigo-700">均价权重 (K2)</span>
                        <span className="font-mono font-bold text-indigo-900">
                          {avgWeight}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={avgWeight}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setAvgWeight(val);
                          setControlWeight(100 - val);
                        }}
                        className="w-full h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-green-500 rounded-full"></span>
                计算指标
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-500">有效投标家数</span>
                  <span className="font-mono font-bold text-lg">
                    {results.filter((r) => r.isValid).length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-500">平均价</span>
                  <span className="font-mono font-bold text-lg text-gray-700">
                    {benchmarkDisplay.avg.toLocaleString("zh-CN", {
                      style: "currency",
                      currency: "CNY",
                    })}
                  </span>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="text-sm text-blue-600 mb-1">
                    基准价 (Benchmark)
                  </div>
                  <div className="font-mono font-bold text-2xl text-blue-800">
                    {benchmarkDisplay.benchmark.toLocaleString("zh-CN", {
                      style: "currency",
                      currency: "CNY",
                    })}
                  </div>
                  {mode === "double" && (
                    <div className="text-xs text-blue-400 mt-2">
                      = {limitPrice.toLocaleString()} × {controlWeight}% +{" "}
                      {benchmarkDisplay.avg.toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}{" "}
                      × {avgWeight}%
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 右列：投标人管理 + 结果 */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-lg font-semibold">
                  投标人管理 ({bidders.length})
                </h2>
                <button
                  onClick={addBidder}
                  className="hover:cursor-pointer px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors flex items-center gap-1"
                >
                  + 添加投标人
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-200">
                      <th className="p-4 font-medium text-nowrap">序号</th>
                      <th className="p-4 font-medium text-nowrap w-1/3">
                        单位名称
                      </th>
                      <th className="p-4 font-medium text-nowrap">报价 (元)</th>
                      <th className="p-4 font-medium text-nowrap text-center">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {bidders.map((bidder, index) => (
                      <tr key={bidder.id} className="group hover:bg-gray-50/50">
                        <td className="p-4 text-gray-400 font-mono text-sm">
                          {index + 1}
                        </td>
                        <td className="p-4">
                          <input
                            type="text"
                            value={bidder.name}
                            onChange={(e) =>
                              updateBidder(bidder.id, "name", e.target.value)
                            }
                            className="w-full bg-transparent border-b border-transparent focus:border-blue-500 outline-none px-1 py-0.5 transition-colors"
                            placeholder="输入名称"
                          />
                        </td>
                        <td className="p-4">
                          <input
                            type="number"
                            value={bidder.price}
                            onChange={(e) =>
                              updateBidder(bidder.id, "price", e.target.value)
                            }
                            className={`w-full bg-transparent border-b outline-none px-1 py-0.5 font-mono ${
                              parseFloat(bidder.price) > limitPrice
                                ? "text-red-500 border-red-200 focus:border-red-500"
                                : "text-gray-800 border-transparent focus:border-blue-500"
                            }`}
                            placeholder="0.00"
                          />
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => removeBidder(bidder.id)}
                            className="text-gray-300 hover:text-red-500 transition-colors hover:cursor-pointer"
                            title="删除"
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-800">
                  计算结果排名
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                      <th className="p-4 font-medium text-nowrap">排名</th>
                      <th className="p-4 font-medium text-nowrap">单位名称</th>
                      <th className="p-4 font-medium text-nowrap text-right">
                        报价
                      </th>
                      <th className="p-4 font-medium text-nowrap text-center">
                        偏差 (%)
                      </th>
                      <th className="p-4 font-medium text-nowrap text-right">
                        得分
                      </th>
                      <th className="p-4 font-medium text-nowrap text-center">
                        状态
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {results.map((r, index) => (
                      <tr
                        key={r.id}
                        className={
                          r.isValid
                            ? index === 0
                              ? "bg-yellow-50/50"
                              : ""
                            : "bg-red-50/30 grayscale"
                        }
                      >
                        <td className="p-4">
                          {r.isValid ? (
                            <span
                              className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                                index === 0
                                  ? "bg-yellow-100 text-yellow-700"
                                  : index === 1
                                    ? "bg-gray-100 text-gray-700"
                                    : index === 2
                                      ? "bg-orange-50 text-orange-700"
                                      : "text-gray-400"
                              }`}
                            >
                              {index + 1}
                            </span>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td
                          className={`p-4 font-medium ${r.isValid ? "text-gray-900" : "text-gray-400"}`}
                        >
                          {r.name}
                        </td>
                        <td className="p-4 text-right font-mono text-gray-600">
                          {parseFloat(r.price).toLocaleString()}
                        </td>
                        <td className="p-4 text-center text-sm">
                          {r.isValid ? (
                            <span
                              className={
                                parseFloat(r.deviation) > 0
                                  ? "text-red-500"
                                  : "text-gray-400"
                              }
                            >
                              {parseFloat(r.deviation) > 0 ? "+" : ""}
                              {r.deviation}%
                            </span>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <span
                            className={`font-bold font-mono text-lg ${r.isValid ? (index === 0 ? "text-green-600" : "text-gray-800") : "text-gray-300"}`}
                          >
                            {r.score}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <span
                            className={`px-2 py-1 min-w-[52px] inline-block rounded text-xs font-medium ${
                              r.isValid
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {r.reason}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* ========= 图表展示区 ========= */}
        <section className="pt-6 border-t border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="w-1.5 h-8 bg-blue-600 rounded-full"></span>
            可视化分析
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. 报价分布 - 柱状图 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <QuoteBarChart
                chartKey="quote_bar_chart"
                categories={barChartData.categories}
                values={barChartData.values}
                title="报价分布柱状图"
                unit="笔"
              />
            </div>

            {/* 2. 报价分布 - 箱线图 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <QuoteBoxChart
                chartKey="quote_box_chart"
                categories={boxChartData.categories}
                boxData={boxChartData.boxData}
                outliers={boxChartData.outliers}
                title="报价分布箱线图"
                unit="万"
              />
            </div>

            {/* 3. 得分变化趋势图 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <ScoreTrendChart
                chartKey="score_trend_chart"
                xData={trendChartData.xData}
                seriesList={trendChartData.seriesList}
                title="得分变化趋势图"
                unit="分"
              />
            </div>

            {/* 4. 竞争对手雷达图 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <CompetitorRadarChart
                chartKey="competitor_radar_chart"
                indicators={radarChartData.indicators}
                seriesList={radarChartData.seriesList}
                title="竞争对手多维对比"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
