# 故障排查指南

## 注册失败问题排查

如果遇到注册失败，请按照以下步骤逐一检查：

### 1. 检查后端服务是否运行

```bash
# 在 backend 目录下
npm run dev
```

应该看到类似输出：
```
服务器运行在端口 3000
数据库连接成功
```

如果看到 "数据库连接失败"，请继续下面的步骤。

### 2. 测试数据库连接

```bash
# 在 backend 目录下
node test-db.js
```

这个脚本会：
- 测试数据库连接
- 检查必要的表是否存在
- 显示详细的错误信息

### 3. 常见错误及解决方案

#### 错误 1: 数据库连接失败

**症状**: 后端启动时显示 "数据库连接失败"

**可能原因**:
- MySQL 服务未运行
- 数据库配置错误（用户名/密码/主机）
- 数据库不存在

**解决方案**:
1. 确认 MySQL 服务正在运行
   ```bash
   # Windows (以管理员身份运行)
   net start MySQL
   
   # Linux/Mac
   sudo systemctl start mysql
   # 或
   sudo service mysql start
   ```

2. 检查 `.env` 文件配置
   ```bash
   cd backend
   # 确认 .env 文件存在且配置正确
   cat .env  # Linux/Mac
   type .env  # Windows
   ```

3. 手动测试数据库连接
   ```bash
   mysql -u root -p
   # 输入密码后，执行：
   SHOW DATABASES;
   ```

#### 错误 2: 数据表不存在

**症状**: 注册时提示 "数据库表不存在"

**解决方案**:
```bash
# 方法 1: 使用 MySQL 命令行
mysql -u root -p < backend/database/init.sql

# 方法 2: 登录 MySQL 后执行
mysql -u root -p
source backend/database/init.sql;
```

#### 错误 3: 用户名已存在

**症状**: 注册时提示 "用户名已存在"

**解决方案**:
- 这是正常情况，说明该用户名已被注册
- 尝试使用其他用户名
- 或者先登录该账号

#### 错误 4: 前端无法连接后端

**症状**: 浏览器控制台显示网络错误

**检查清单**:
1. ✅ 后端服务是否在运行（http://localhost:3000）
2. ✅ 浏览器访问 http://localhost:3000/api/health 是否有响应
3. ✅ 前端代理配置是否正确（`vite.config.js`）
4. ✅ 浏览器控制台是否有 CORS 错误

**解决方案**:
```bash
# 检查后端是否响应
curl http://localhost:3000/api/health

# 应该返回: {"status":"ok","message":"服务器运行正常"}
```

### 4. 完整检查清单

在尝试注册前，请确认：

- [ ] MySQL 服务正在运行
- [ ] 数据库 `personal_finance` 已创建
- [ ] 所有数据表已创建（users, categories, records, tasks）
- [ ] `.env` 文件配置正确
- [ ] 后端服务正在运行（端口 3000）
- [ ] 前端服务正在运行（端口 5173）
- [ ] 浏览器控制台没有错误信息

### 5. 调试步骤

#### 步骤 1: 检查后端日志

启动后端服务，查看控制台输出：
```bash
cd backend
npm run dev
```

注册时，后端应该输出：
- 请求信息
- 数据库操作结果
- 任何错误信息

#### 步骤 2: 检查浏览器控制台

1. 打开浏览器开发者工具（F12）
2. 切换到 "Network" 标签
3. 尝试注册
4. 查看注册请求的响应

**正常响应** (200):
```json
{
  "message": "注册成功",
  "token": "...",
  "user": { ... }
}
```

**错误响应** (400/500):
```json
{
  "message": "错误信息"
}
```

#### 步骤 3: 直接测试 API

使用 Postman 或 curl 直接测试注册接口：

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"123456"}'
```

### 6. 快速修复脚本

如果数据库表不存在，可以快速修复：

```bash
# Windows PowerShell
cd backend
$env:DB_PASSWORD="Yctadazzh06."
mysql -u root -p$env:DB_PASSWORD < database/init.sql

# Linux/Mac
cd backend
mysql -u root -p < database/init.sql
```

### 7. 获取帮助

如果以上步骤都无法解决问题，请提供以下信息：

1. 后端控制台的完整错误信息
2. 浏览器控制台的错误信息
3. `test-db.js` 的输出结果
4. `.env` 文件内容（隐藏密码）
