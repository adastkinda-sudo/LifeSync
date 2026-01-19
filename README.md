# LifeSync - 个人财务与事务管理系统

LifeSync 是一个现代化的个人财务与事务管理平台，致力于通过极致的 UI 设计和流畅的交互体验，帮助用户高效管理生活。

## ✨ 核心特性

### 界面预览
> *仪表盘：一站式概览今日待办与财务状况*
![仪表盘](./screenshots/dashboard.png)

### 财务管理系统
- **智能记账**: 支持收入/支出记录，内置分类管理与自定义分类。
![记账明细](./screenshots/finance_list.png)
- **数据可视化**: 
    - 集成 ECharts 实现消费趋势折线图。
    - 支出构成饼图，清晰展示资金流向。
    - 每日/每月收支总览。
![统计分析](./screenshots/analytics.png)
- **账单筛选**: 支持按年月快速筛选历史账单。

### 事务管理系统
- **待办事项 (To-Do)**: 支持任务状态切换、优先级标记（重要/紧急）。
![事务管理](./screenshots/tasks.png)
- **任务联动**: 任务完成时可自动关联生成支出记录（如购物清单结算），实现事务与财务的无缝打通。
- **优先级视图**: 仪表盘直观展示高优先级待办事项。

### 🎨 交互与设计
- **Glassmorphism 风格**: 全站采用现代磨砂玻璃质感设计，配合动态渐变背景，提供沉浸式视觉体验。
- **深色模式 (Dark Mode)**: 完美适配的深色主题，支持一键无缝切换，所有组件细节（表格、下拉框、图表）均经过精细调优。
- **响应式布局**: 基于 Element Plus 的栅格系统，完美适配不同屏幕尺寸。

### 🚀 架构亮点
- **条件式数据刷新**: 引入 Pinia 状态管理实现智能数据同步，仅在数据变更（如添加记录/任务）时触发刷新，杜绝无效请求。
- **SPA 无刷新体验**: 利用 Vue Router 和 Keep-alive 机制，实现页面秒级切换，数据持久驻留。

---

## 🛠 技术栈

### 前端 (Frontend)
- **核心框架**: Vue 3 (Composition API)
- **构建工具**: Vite 5
- **UI 组件库**: Element Plus
- **状态管理**: Pinia
- **路由管理**: Vue Router 4
- **图表库**: ECharts 5
- **HTTP 客户端**: Axios

### 后端 (Backend)
- **运行环境**: Node.js
- **Web 框架**: Express
- **数据库**: MySQL 5.7+
- **ORM/驱动**: mysql2
- **身份认证**: JSON Web Token (JWT)
- **加密**: bcryptjs

---

## 📂 项目结构

```
LifeSync/
├── backend/                 # Node.js 后端 API 服务
│   ├── config/             # 数据库连接配置
│   ├── routes/             # API 路由定义 (Auth, Finance, Task, Analytics)
│   ├── middleware/         # 中间件 (JWT Auth)
│   └── server.js           # 服务入口
│
├── frontend/               # Vue 3 前端应用
│   ├── src/
│   │   ├── views/          # 页面组件 (Dashboard, Finance, Tasks...)
│   │   ├── components/     # 业务组件
│   │   ├── stores/         # Pinia 状态存储 (User, Theme, Refresh)
│   │   └── utils/          # 工具函数 (Axios封装)
│   └── vite.config.js
│
```

---

## 🚀 快速开始

详细的安装配置与启动步骤，请查看项目根目录下的 [快速启动指南](./QUICKSTART.md)。

---

