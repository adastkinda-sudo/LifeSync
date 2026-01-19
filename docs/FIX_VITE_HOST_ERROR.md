# Vite Host 限制错误解决方案

## 错误信息
```
Blocked request. This host ("xxx.ngrok-free.dev") is not allowed.
To allow this host, add "xxx.ngrok-free.dev" to `server.allowedHosts` in vite.config.js.
```

**原因**: Vite 的安全特性，默认只允许 localhost 访问

---

## 🔧 解决方案

### 修改 vite.config.js

编辑 `frontend/vite.config.js`，在 `server` 配置中添加 `allowedHosts`:

```javascript
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    // 允许所有主机访问（用于 ngrok 分享）
    allowedHosts: [
      'localhost',
      '.ngrok.io',
      '.ngrok-free.app',
      '.ngrok-free.dev'
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
```

### 配置说明

- `'localhost'`: 允许本地访问
- `'.ngrok.io'`: 允许所有 ngrok.io 域名
- `'.ngrok-free.app'`: 允许所有 ngrok-free.app 域名
- `'.ngrok-free.dev'`: 允许所有 ngrok-free.dev 域名

**注意**: 使用通配符 `.ngrok.io` 可以匹配所有 ngrok 子域名，这样每次 ngrok 地址变化时都不需要修改配置。

---

## ✅ 修改后重启前端服务

修改配置后，需要重启前端服务：

```bash
# 在运行前端的终端中
# 按 Ctrl + C 停止服务
# 然后重新启动
cd frontend
npm run dev
```

---

## 🎯 其他解决方案

### 方案 1: 允许所有主机（不推荐，仅开发环境）

如果不想每次配置域名，可以允许所有主机：

```javascript
server: {
  host: '0.0.0.0',
  port: 5173,
  allowedHosts: 'all',  // 允许所有主机
  // ...
}
```

**⚠️ 警告**: 这会在开发环境中禁用 Host 检查，仅用于开发测试，不要用于生产环境！

### 方案 2: 动态添加特定域名

如果需要更精确的控制，可以添加特定域名：

```javascript
server: {
  host: '0.0.0.0',
  port: 5173,
  allowedHosts: [
    'localhost',
    'egotistic-phoebe-glaucescent.ngrok-free.dev',  // 你的具体域名
  ],
  // ...
}
```

但这样每次 ngrok 地址变化都需要修改配置，不推荐。

---

## 💡 推荐配置

**最佳实践**（已更新到你的配置中）:

```javascript
allowedHosts: [
  'localhost',
  '.ngrok.io',
  '.ngrok-free.app',
  '.ngrok-free.dev'
]
```

这样：
- ✅ 支持本地开发
- ✅ 支持所有 ngrok 域名（免费版和付费版）
- ✅ 不需要每次修改配置
- ✅ 保持一定的安全性

---

## 🔍 验证配置

修改并重启后：

1. 访问 ngrok 地址
2. 应该不再出现 Host 限制错误
3. 页面可以正常加载

---

## 📝 注意事项

1. **仅开发环境**: `allowedHosts` 只在开发服务器中生效，不影响生产构建
2. **安全性**: 使用通配符 `.ngrok.io` 是安全的，因为只有 ngrok 会使用这些域名
3. **重启服务**: 修改配置后必须重启前端服务才能生效

---

## 🚀 完整分享流程（更新版）

现在配置已更新，完整流程：

```bash
# 1. 启动后端
cd backend
npm run dev

# 2. 启动前端（已配置允许 ngrok）
cd frontend
npm run dev

# 3. 启动后端 ngrok
ngrok http 3000
# 复制地址，例如: https://abc123.ngrok.io

# 4. 配置前端 API（使用配置脚本或手动）
cd frontend
configure-api.bat  # Windows
# 输入后端 ngrok 地址

# 5. 重启前端服务

# 6. 启动前端 ngrok
ngrok http 5173
# 把这个地址发给好友！
```

现在应该可以正常访问了！🎉
