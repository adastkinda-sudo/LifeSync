# LifeSync - 个人财务与事务管理系统

一个基于 Vue 3 + Node.js + MySQL 的个人财务与事务管理平台，帮助用户管理财务和待办事项。

## 功能特性

### 用户账户模块
- 用户注册/登录
- JWT 身份认证
- 个人设置

### 财务管理模块
- 记账功能（收入/支出）
- 分类管理（系统默认 + 自定义）
- 账单记录查询、编辑、删除
- 按月份筛选记录

### 统计分析模块
- 总览数据（今日/本月/本年支出）
- 消费趋势图（折线图）
- 分类占比统计（饼图）
- 支出排行榜（Top 5）

### 事务/待办模块
- 待办事项管理
- 任务状态切换
- 任务完成时联动记账功能

## 技术栈

### 前端
- Vue 3 (Composition API)
- Vue Router 4
- Pinia (状态管理)
- Element Plus (UI组件库)
- ECharts (图表库)
- Axios (HTTP客户端)
- Vite (构建工具)

### 后端
- Node.js
- Express
- MySQL
- JWT (身份认证)
- bcryptjs (密码加密)

## 项目结构

```
LifeSync/
├── backend/                 # 后端服务
│   ├── config/             # 配置文件
│   │   └── database.js     # 数据库配置
│   ├── routes/             # 路由
│   │   ├── auth.js         # 认证路由
│   │   ├── finance.js      # 财务路由
│   │   ├── category.js     # 分类路由
│   │   ├── task.js         # 任务路由
│   │   └── analytics.js    # 统计路由
│   ├── middleware/         # 中间件
│   │   └── auth.js         # JWT认证中间件
│   ├── database/           # 数据库脚本
│   │   └── init.sql        # 初始化SQL
│   ├── server.js           # 服务器入口
│   └── package.json
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── views/          # 页面组件
│   │   ├── layouts/        # 布局组件
│   │   ├── stores/         # Pinia状态管理
│   │   ├── router/         # 路由配置
│   │   ├── utils/          # 工具函数
│   │   └── main.js         # 入口文件
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── docs/                   # 项目文档
├── scripts/                # 调试脚本
└── README.md
```

## 快速开始

### 环境要求
- Node.js >= 16.0.0
- MySQL >= 5.7

### 1. 数据库初始化

```bash
# 登录MySQL
mysql -u root -p

# 执行初始化脚本
source backend/database/init.sql
```

### 2. 后端配置

```bash
cd backend

# 安装依赖
npm install

# 复制环境变量文件
cp .env.example .env

# 编辑 .env 文件，配置数据库连接和JWT密钥
# PORT=3000
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=your_password
# DB_NAME=personal_finance
# JWT_SECRET=your_jwt_secret_key_here

# 启动开发服务器
npm run dev
```

### 3. 前端配置

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 4. 访问应用

- 前端地址: http://localhost:5173
- 后端API: http://localhost:3000

## API 接口文档

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 财务接口
- `GET /api/finance` - 获取账单记录列表
- `POST /api/finance` - 创建账单记录
- `PUT /api/finance/:id` - 更新账单记录
- `DELETE /api/finance/:id` - 删除账单记录

### 分类接口
- `GET /api/category` - 获取所有分类
- `POST /api/category` - 创建自定义分类
- `DELETE /api/category/:id` - 删除自定义分类

### 任务接口
- `GET /api/task` - 获取待办事项列表
- `POST /api/task` - 创建待办事项
- `PUT /api/task/:id` - 更新待办事项
- `DELETE /api/task/:id` - 删除待办事项

### 统计接口
- `GET /api/analytics/overview` - 获取总览数据
- `GET /api/analytics/trend` - 获取消费趋势
- `GET /api/analytics/category-stats` - 获取分类统计
- `GET /api/analytics/top-categories` - 获取Top 5分类

## 开发说明

### 数据库设计

- **users**: 用户表
- **categories**: 分类表（系统默认 + 用户自定义）
- **records**: 账单记录表
- **tasks**: 待办事项表

详细表结构请查看 `backend/database/init.sql`

### 认证机制

系统使用 JWT (JSON Web Token) 进行身份认证。登录成功后，前端将 token 存储在 localStorage 中，后续请求在请求头中携带 token。

### 数据隔离

所有数据查询都基于 `user_id` 进行过滤，确保用户只能访问自己的数据。

## 注意事项

1. 生产环境部署前，请修改 `.env` 中的 `JWT_SECRET` 为强随机字符串
2. 建议在生产环境中使用 HTTPS
3. 数据库密码应使用强密码
4. 定期备份数据库数据

## 许可证

ISC
