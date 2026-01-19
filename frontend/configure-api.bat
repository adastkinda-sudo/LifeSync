@echo off
chcp 65001 >nul
echo ========================================
echo API 地址配置工具
echo ========================================
echo.
echo 此工具将帮助你配置前端 API 地址，让好友能够访问后端服务
echo.

set /p BACKEND_URL="请输入后端地址 (例如: https://abc123.ngrok.io 或 http://192.168.1.100:3000): "

if "%BACKEND_URL%"=="" (
    echo 错误: 地址不能为空！
    pause
    exit /b 1
)

echo.
echo 正在更新配置...
echo.

REM 备份原文件
copy "src\utils\api.js" "src\utils\api.js.bak" >nul 2>&1

REM 使用 PowerShell 替换配置
powershell -Command "$content = Get-Content 'src\utils\api.js' -Raw; $content = $content -replace \"baseURL: '/api'\", \"baseURL: '%BACKEND_URL%/api'\"; Set-Content 'src\utils\api.js' -Value $content -NoNewline"

if %ERRORLEVEL% EQU 0 (
    echo ✅ 配置成功！
    echo.
    echo 已更新: frontend/src/utils/api.js
    echo API 地址: %BACKEND_URL%/api
    echo.
    echo ⚠️  重要提示:
    echo    1. 请重启前端服务 (Ctrl+C 然后 npm run dev)
    echo    2. 确保后端服务正在运行
    echo    3. 确保后端地址可以访问
    echo.
) else (
    echo ❌ 配置失败，请检查文件路径
    echo.
)

pause
