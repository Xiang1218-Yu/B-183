import { useState, useMemo } from "react";
import "./App.css";
import {
  BarChart,
  BoxplotChart,
  TrendChart,
  RadarChart,
  ChartManager,
} from "./components/charts";

function App() {
  // Configuration State
  const [mode, setMode] = useState("double"); // 'double' | 'single'
  const [limitPrice, setLimitPrice] = useState(1000000);
  const [controlWeight, setControlWeight] = useState(30); // 30% Limit Price
  const [avgWeight, setAvgWeight] = useState(70); // 70% Average Price
  const [maxScore, setMaxScore] = useState(100);
  const [deductionFactor, setDeductionFactor] = useState(1); // Points deducted per 1% deviation

  // Bidders State
  const [bidders, setBidders] = useState([
    { id: 1, name: "投标人 A", price: 980000 },
    { id: 2, name: "投标人 B", price: 950000 },
    { id: 3, name: "投标人 C", price: 920000 },
    { id: 4, name: "投标人 D", price: 1050000 }, // Intentionally over limit for demo
  ]);

  // Actions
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
      bidders.map((b) => (b.id === id ? { ...b, [field]: value } : b)),
    );
  };

  // Calculation Logic
  const results = useMemo(() => {
    // 1. Identify Valid Bids
    const validBidders = bidders.filter((b) => {
      const p = parseFloat(b.price);
      return !isNaN(p) && p > 0 && p <= limitPrice;
    });

    const validPrices = validBidders.map((b) => parseFloat(b.price));

    // 2. Calculate Benchmark
    let benchmark = 0;
    let avgPrice = 0;

    if (validPrices.length > 0) {
      if (mode === "single") {
        // Single Low: Benchmark is the lowest valid price
        benchmark = Math.min(...validPrices);
      } else {
        // Double Low: Composite of Limit and Average
        const sum = validPrices.reduce((acc, val) => acc + val, 0);
        avgPrice = sum / validPrices.length;
        // Formula: Limit * K1 + Avg * K2
        benchmark =
          limitPrice * (controlWeight / 100) + avgPrice * (avgWeight / 100);
      }
    }

    // 3. Calculate Scores
    return bidders
      .map((b) => {
        const p = parseFloat(b.price);

        // Validity Check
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

        // Score Calculation
        let score = 0;
        let deviation = 0; // Percentage deviation

        if (benchmark > 0) {
          if (mode === "single") {
            // Single Low: Lowest price = max score.
            // Often logic is: S - (Price - Benchmark)/Benchmark * 100 * k
            // Since Price >= Benchmark (lowest), deviation is positive.
            const diff = p - benchmark;
            const ratio = (diff / benchmark) * 100;
            deviation = ratio;
            score = maxScore - ratio * deductionFactor;
          } else {
            // Double Low: |Price - Benchmark|
            const diff = Math.abs(p - benchmark);
            const ratio = (diff / benchmark) * 100;
            deviation = ratio;
            score = maxScore - ratio * deductionFactor;
          }
        }

        return {
          ...b,
          isValid: true,
          score: Math.max(0, score).toFixed(2), // No negative scores
          deviation: deviation.toFixed(2),
          reason: "有效",
        };
      })
      .sort((a, b) => b.score - a.score); // Sort by score descending
  }, [
    bidders,
    mode,
    limitPrice,
    controlWeight,
    avgWeight,
    maxScore,
    deductionFactor,
  ]);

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

  /**
   * 动态生成趋势图数据 - 根据当前投标人模拟多轮得分数据
   */
  const trendChartData = useMemo(() => {
    const rounds = ["第1轮", "第2轮", "第3轮", "第4轮", "第5轮", "第6轮", "第7轮"];
    
    const generateTrendData = (bidderName, baseScore) => {
      const data = [];
      let score = baseScore;
      for (let i = 0; i < rounds.length; i++) {
        const change = (Math.random() - 0.5) * 10;
        score = Math.max(60, Math.min(100, score + change));
        data.push(Math.round(score * 100) / 100);
      }
      return { name: bidderName, data };
    };

    const validResults = results.filter((r) => r.isValid);
    if (validResults.length === 0) {
      return {
        data: [
          { name: "示例投标人", data: [85, 88, 92, 89, 95, 93, 96] }
        ],
        categories: rounds
      };
    }

    return {
      data: validResults.map((r) => 
        generateTrendData(r.name, parseFloat(r.score) || 80)
      ),
      categories: rounds
    };
  }, [results]);

  /**
   * 动态生成雷达图数据 - 根据当前投标人数据生成多维度对比
   */
  const radarChartData = useMemo(() => {
    const indicators = [
      { name: "报价竞争力", max: 100 },
      { name: "技术方案", max: 100 },
      { name: "企业资质", max: 100 },
      { name: "项目经验", max: 100 },
      { name: "服务能力", max: 100 },
      { name: "交付周期", max: 100 },
    ];

    const generateRadarValue = (bidderName, baseScore) => {
      const values = [];
      indicators.forEach((indicator, index) => {
        if (indicator.name === "报价竞争力") {
          values.push(Math.round(baseScore));
        } else {
          const randomFactor = 70 + Math.random() * 25;
          values.push(Math.round(randomFactor));
        }
      });
      return values;
    };

    const validResults = results.filter((r) => r.isValid);
    if (validResults.length === 0) {
      return {
        indicators,
        data: [
          { name: "示例投标人", value: [85, 90, 88, 92, 87, 90] }
        ]
      };
    }

    return {
      indicators,
      data: validResults.map((r) => ({
        name: r.name,
        value: generateRadarValue(r.name, parseFloat(r.score) || 80)
      }))
    };
  }, [results]);

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-800">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <header className="md:flex md:items-center md:justify-between pb-6 border-b border-gray-200">
          <div>
            <h1 className="text-3xl font-bold text-blue-600">
              投标报价模拟计算器
            </h1>
            <p className="text-gray-500 mt-1">
              支持单低与双低模式，实时计算得分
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
          {/* Left Column: Configuration */}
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

          {/* Right Column: Bidders & Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* Bidder List */}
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

            {/* Results Table */}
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

        {/* 数据可视化展示区域 */}
        <div className="space-y-6">
          <header className="md:flex md:items-center md:justify-between pb-6 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-bold text-blue-600">
                数据可视化分析
              </h2>
              <p className="text-gray-500 mt-1">
                柱状图、箱线图展示报价分布，趋势图展示得分变化，雷达图对比竞争对手
              </p>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 柱状图 - 报价分布 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                柱状图 - 投标人报价分布
              </h3>
              <BarChart
                id="bar-chart-price"
                data={results.map((r) => ({
                  name: r.name,
                  value: parseFloat(r.price) || 0,
                }))}
                title="投标人报价分布"
                xAxisName="投标人"
                yAxisName="报价金额(元)"
                style={{ height: "350px", width: "100%" }}
              />
            </div>

            {/* 箱线图 - 报价统计分布 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                箱线图 - 报价统计分布
              </h3>
              <BoxplotChart
                id="boxplot-price"
                data={results.filter((r) => r.isValid).map((r) => parseFloat(r.price))}
                categories={["报价分布"]}
                title="报价统计箱线图"
                yAxisName="报价金额(元)"
                showOutliers={true}
                style={{ height: "350px", width: "100%" }}
              />
            </div>

            {/* 趋势分析图 - 得分变化趋势（动态响应投标人变化） */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                趋势图 - 得分变化趋势
              </h3>
              <TrendChart
                id="trend-score"
                data={trendChartData.data}
                categories={trendChartData.categories}
                title="多轮投标得分变化趋势"
                xAxisName="轮次"
                yAxisName="得分"
                smooth={true}
                areaStyle={false}
                showMarkPoint={true}
                showMarkLine={true}
                style={{ height: "350px", width: "100%" }}
              />
            </div>

            {/* 雷达图 - 竞争对手多维度对比（动态响应投标人变化） */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                雷达图 - 投标人多维度对比
              </h3>
              <RadarChart
                id="radar-competitor"
                indicators={radarChartData.indicators}
                data={radarChartData.data}
                title="投标人多维度对比分析"
                areaStyle={true}
                style={{ height: "350px", width: "100%" }}
              />
            </div>
          </div>

          {/* 当前得分柱状图 */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-300">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              当前计算结果得分排名
            </h3>
            <BarChart
              id="bar-chart-score"
              data={results
                .filter((r) => r.isValid)
                .map((r) => ({
                  name: r.name,
                  value: parseFloat(r.score) || 0,
                }))}
              title="投标人得分排名"
              xAxisName="投标人"
              yAxisName="得分"
              horizontal={true}
              style={{ height: "300px", width: "100%" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
