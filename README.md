# LifeSync - 个人财务与事务管理系统

LifeSync 是一个现代化的个人财务与事务管理平台，致力于通过极致的 UI 设计和流畅的交互体验，帮助用户高效管理生活。

## ✨ 核心特性

### 界面预览
> *仪表盘：一站式概览今日待办与财务状况*
![仪表盘](./screenshots/dashboard.png)

### 🔐 用户认证
> *安全美观的登录与注册流程*
![登录页面](./screenshots/login.png)
![注册页面](./screenshots/register.png)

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

## 🔌 API 接口文档

### 🔐 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 💰 财务接口
- `GET /api/finance` - 获取账单记录列表
- `POST /api/finance` - 创建账单记录
- `PUT /api/finance/:id` - 更新账单记录
- `DELETE /api/finance/:id` - 删除账单记录

### 🏷️ 分类接口
- `GET /api/category` - 获取所有分类
- `POST /api/category` - 创建自定义分类
- `DELETE /api/category/:id` - 删除自定义分类

### 📝 任务接口
- `GET /api/task` - 获取待办事项列表
- `POST /api/task` - 创建待办事项
- `PUT /api/task/:id` - 更新待办事项
- `DELETE /api/task/:id` - 删除待办事项

### 📊 统计接口
- `GET /api/analytics/overview` - 获取总览数据
- `GET /api/analytics/trend` - 获取消费趋势
- `GET /api/analytics/category-stats` - 获取分类统计
- `GET /api/analytics/top-categories` - 获取 Top 5 分类

---

## 💻 开发说明

### 🗄️ 数据库设计
详细表结构请查看 `backend/database/init.sql`。
- **users**: 用户表
- **categories**: 分类表（系统默认 + 用户自定义）
- **records**: 账单记录表
- **tasks**: 待办事项表

### 🛡️ 认证机制
系统使用 **JWT (JSON Web Token)** 进行身份认证。登录成功后，前端将 token 存储在 localStorage 中，后续请求在请求头 `Authorization` 中携带 token。

### 🔒 数据隔离
所有数据查询都严格基于 `user_id` 进行过滤，确保用户只能访问自己的数据。

---

## ⚠️ 注意事项

1. **生产部署**: 请修改 `.env` 中的 `JWT_SECRET` 为强随机字符串。
2. **安全建议**: 建议在生产环境中使用 HTTPS。
3. **数据安全**: 数据库密码应使用强密码，并定期备份数据库数据。

## 📄 许可证

ISC

---

