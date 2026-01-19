# 快速启动指南

## 前置条件

1. 安装 Node.js (>= 16.0.0)
2. 安装 MySQL (>= 5.7)
3. 确保 MySQL 服务正在运行

## 步骤 1: 初始化数据库

```bash
# 登录 MySQL
mysql -u root -p

# 执行以下命令创建数据库和表
source backend/database/init.sql

# 或者直接复制 SQL 内容执行
```

## 步骤 2: 配置后端

```bash
cd backend

# 安装依赖
npm install

# 复制环境变量文件
copy env.example .env  # Windows
# 或
cp env.example .env    # Linux/Mac

# 编辑 .env 文件，修改以下配置：
# DB_PASSWORD=你的MySQL密码
# JWT_SECRET=一个随机字符串（用于JWT加密）
```

## 步骤 3: 启动后端服务

```bash
# 在 backend 目录下
npm run dev
```

后端服务将在 http://localhost:3000 启动

## 步骤 4: 配置前端

```bash
cd frontend

# 安装依赖
npm install
```

## 步骤 5: 启动前端服务

```bash
# 在 frontend 目录下
npm run dev
```

前端应用将在 http://localhost:5173 启动

## 步骤 6: 访问应用

1. 打开浏览器访问 http://localhost:5173
2. 首次使用需要注册账号
3. 注册成功后自动登录

## 常见问题

### 1. 数据库连接失败

- 检查 MySQL 服务是否运行
- 检查 `.env` 文件中的数据库配置是否正确
- 确认数据库用户有足够权限

### 2. 端口被占用

- 后端默认端口 3000，可在 `.env` 中修改 `PORT`
- 前端默认端口 5173，可在 `vite.config.js` 中修改

### 3. 依赖安装失败

- 尝试清除缓存：`npm cache clean --force`
- 删除 `node_modules` 和 `package-lock.json`，重新安装

### 4. 前端无法连接后端

- 确认后端服务正在运行
- 检查 `vite.config.js` 中的代理配置
- 确认后端 CORS 配置正确

## 开发建议

1. 使用代码编辑器（如 VS Code）打开项目根目录
2. 安装推荐的扩展：
   - ESLint
   - Prettier
   - Vetur 或 Volar (Vue 3)
3. 开发时保持后端和前端服务同时运行
