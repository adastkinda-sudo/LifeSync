# LifeSync 项目结构说明

## 📁 项目目录结构

```
LifeSync/
├── README.md                 # 项目主文档
├── PROJECT_STRUCTURE.md      # 项目结构说明（本文件）
│
├── backend/                  # 🔵 后端核心代码
│   ├── config/              
│   │   └── database.js      # 数据库连接配置
│   ├── database/            
│   │   └── init.sql         # 数据库初始化脚本
│   ├── middleware/          
│   │   └── auth.js          # JWT 认证中间件
│   ├── routes/              # API 路由
│   │   ├── auth.js          # 用户认证
│   │   ├── category.js      # 分类管理
│   │   ├── finance.js       # 财务记录
│   │   ├── task.js          # 任务管理
│   │   └── analytics.js     # 数据统计
│   ├── .env                 # 环境变量（需配置）
│   ├── env.example          # 环境变量模板
│   ├── package.json         # 后端依赖
│   └── server.js            # 后端入口
│
├── frontend/                # 🟢 前端核心代码
│   ├── public/              # 静态资源
│   ├── src/                 
│   │   ├── layouts/         # 布局组件
│   │   ├── router/          # 路由配置
│   │   ├── stores/          # 状态管理
│   │   ├── utils/           # 工具函数
│   │   ├── views/           # 页面组件
│   │   ├── App.vue          # 根组件
│   │   └── main.js          # 前端入口
│   ├── index.html           
│   ├── package.json         # 前端依赖
│   └── vite.config.js       # Vite 配置
│
├── docs/                    # 📚 项目文档
│   ├── QUICKSTART.md        # 快速开始指南
│   ├── TROUBLESHOOTING.md   # 故障排查
│   ├── FIX_PORT_ERROR.md    # 端口问题解决
│   ├── FIX_REGISTER.md      # 注册问题修复
│   └── FIX_VITE_HOST_ERROR.md # Vite 错误修复
│
├── scripts/                 # 🔧 调试脚本
│   ├── check-records.js     # 数据库记录检查
│   ├── check-return-data.js # 返回数据检查
│   └── test-db.js           # 数据库连接测试
│
└── dev-tools/               # ⚙️ 开发者个人工具（非必须）
    ├── README.md            # 工具说明
    ├── kill-port.bat/sh     # 端口清理脚本
    ├── start.bat/sh         # 快速启动脚本
    ├── deploy.sh            # 部署脚本
    ├── configure-api.sh     # API 配置脚本
    └── SHARE_*.md           # 分享功能文档
```

## 🎯 核心文件 vs 辅助文件

| 分类 | 目录 | 说明 |
|------|------|------|
| ✅ 核心代码 | `backend/`, `frontend/` | 项目运行必须 |
| ✅ 项目文档 | `docs/` | 开发/使用指南 |
| ⚠️ 调试工具 | `scripts/` | 开发调试用 |
| ❌ 个人工具 | `dev-tools/` | 作者个人使用，不用分享 |

## 📝 快速开始

```bash
# 1. 安装依赖
cd backend && npm install
cd ../frontend && npm install

# 2. 配置环境
cd backend && copy env.example .env

# 3. 初始化数据库
# 执行 backend/database/init.sql

# 4. 启动项目
cd backend && npm run dev
cd frontend && npm run dev
```

**最后更新**: 2026-01-19
