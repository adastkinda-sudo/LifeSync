import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

// API 基础地址配置
// 开发环境: 使用代理 '/api' (vite.config.js 会代理到后端)
// 分享给好友: 需要改为后端公网地址，例如: 'https://abc123.ngrok.io/api'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000
})

// 请求拦截器
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  response => {
    return response
  },
  error => {
    // 如果是登录接口报401，说明是账号密码错误，不需要清除 Token 和跳转
    if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) {
      localStorage.removeItem('token')
      ElMessage.error('登录已过期，请重新登录')
      router.push('/login')
    } else if (error.response?.data?.message) {
      // 如果是登录接口的报错，且组件已经处理了（比如401），这里就不要弹出了，避免重复
      if (error.config.url.includes('/auth/login') && error.response.status === 401) {
        // pass
      } else {
        ElMessage.error(error.response.data.message)
      }
    } else if (error.code === 'ECONNABORTED') {
      ElMessage.error('请求超时，请检查网络连接')
    } else if (error.message === 'Network Error') {
      ElMessage.error('网络错误，请检查后端服务是否运行')
    } else {
      ElMessage.error(error.message || '请求失败，请稍后重试')
    }
    return Promise.reject(error)
  }
)

export default api
