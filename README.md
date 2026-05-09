# 投标报价模拟计算器 (Bid Simulation Calculator)

## 项目介绍

这是一个基于 React + Vite + Tailwind CSS 开发的现代化投标报价模拟计算应用。该工具旨在辅助投标人员在招投标过程中进行报价测算，通过模拟不同的评审办法，分析最优报价策略。

**核心功能：**

*   **多模式支持**：
    *   **单低模式 (经评审最低价法)**：以最低有效报价为基准进行评分。
    *   **双低模式 (综合评估法)**：结合最高限价和平均价计算基准价（支持自定义 K1/K2 权重）。
*   **参数高度自定义**：
    *   支持设置**最高限价**，自动判定超限价废标。
    *   支持调整**满分分值**和**扣分系数**（每偏差 1% 扣多少分）。
    *   双低模式下可实时拖拽调整**限价权重**与**均价权重**。
*   **实时交互与反馈**：
    *   动态添加/删除任意数量的投标人。
    *   实时计算基准价 (Benchmark)、平均价及各家偏差率。
    *   自动排序并高亮显示排名（金/银/铜牌样式）。
    *   自动识别并标记无效报价（如超限价、零报价等）。

## 项目目录结构

```text
.
├── public/                 # 静态资源目录
├── src/                    # 源代码目录
│   ├── App.jsx             # 核心应用逻辑、状态管理与 UI 组件
│   ├── App.css             # 全局样式文件
│   ├── main.jsx            # React 入口文件
│   └── index.css           # Tailwind CSS 引入
├── Dockerfile              # Docker 镜像构建配置
├── docker-compose.yml      # Docker Compose 服务编排配置
├── index.html              # HTML 入口文件
├── package.json            # 项目依赖与脚本配置
├── vite.config.js          # Vite 构建工具配置
└── eslint.config.js        # 代码规范检查配置
```

## 项目部署

本项目支持 Docker 容器化部署和本地 Node.js 环境部署。

### 方式一：Docker 一键启动（推荐）

无需配置本地 Node.js 环境，确保已安装 [Docker Desktop](https://www.docker.com/products/docker-desktop/) 即可。

1.  **启动服务**
    ```bash
    docker compose up
    ```
    *(如果是首次运行，会自动构建镜像，可能需要几分钟)*

2.  **访问应用**
    打开浏览器访问：[http://localhost:5173](http://localhost:5173)

3.  **停止服务**
    按 `Ctrl+C` 停止，或运行：
    ```bash
    docker compose down
    ```

### 方式二：本地 Node.js 开发

需要预先安装 [Node.js](https://nodejs.org/) (建议 v18 或更高版本)。

1.  **安装依赖**
    ```bash
    # 使用 npm
    npm install
    
    # 或者使用 pnpm (如果已安装)
    pnpm install
    ```

2.  **启动开发服务器**
    ```bash
    npm run dev
    ```

3.  **构建生产版本**
    ```bash
    npm run build
    ```
    构建完成后的静态文件将生成在 `dist` 目录下，可部署至 Nginx 或任何静态网站托管服务。
