<template>
  <div class="register-container">
    <div class="register-backdrop"></div>
    <div class="register-card">
      <!-- 左侧品牌展示区 -->
      <div class="brand-section">
        <div class="brand-content">
          <div class="logo-area">
            <div class="logo-text-wrapper">
              <h1 class="main-title">LifeSync</h1>
              <div class="title-line"></div>
            </div>
          </div>
          <h2 class="sub-title">开启新旅程</h2>
          <p class="description">
            创建账号，开始您的<br>
            个人财务与事务管理之旅。
          </p>
        </div>
        <div class="brand-footer">
          <div class="author">Developed by Adastkinda</div>
          <div class="contact">zzhhui@mail.ecust.edu.cn</div>
        </div>
      </div>
      
      <!-- 右侧注册表单区 -->
      <div class="form-section">
        <div class="form-wrapper">
          <h3 class="form-title">创建账号</h3>
          <p class="form-subtitle">填写以下信息完成注册</p>
          
          <el-form :model="form" :rules="rules" ref="formRef" class="register-form" size="large">
            <el-form-item prop="username">
              <el-input
                v-model="form.username"
                placeholder="用户名"
                :prefix-icon="User"
                class="custom-input"
              />
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="密码"
                :prefix-icon="Lock"
                show-password
                class="custom-input"
              />
            </el-form-item>
            <el-form-item prop="confirmPassword">
              <el-input
                v-model="form.confirmPassword"
                type="password"
                placeholder="确认密码"
                :prefix-icon="Lock"
                show-password
                class="custom-input"
              />
            </el-form-item>
            <el-form-item prop="email">
              <el-input
                v-model="form.email"
                placeholder="邮箱（可选）"
                :prefix-icon="Message"
                class="custom-input"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                :loading="loading"
                @click="handleRegister"
                class="submit-btn"
                round
              >
                立即注册
              </el-button>
            </el-form-item>
            
            <div class="form-footer">
              <span class="has-account">已有账号？</span>
              <a class="login-link" @click.prevent="$router.push('/login')">立即登录</a>
            </div>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import { User, Lock, Message } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  email: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名长度不能少于3位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const handleRegister = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      const result = await userStore.register(
        form.username,
        form.password,
        form.email || undefined
      )
      loading.value = false
      
      if (result.success) {
        ElMessage.success('注册成功')
        router.push('/')
      } else {
        ElMessage.error(result.message)
      }
    }
  })
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: url('/bg_blue.png') no-repeat center center;
  background-size: cover;
  position: relative;
  overflow: hidden;
  font-family: 'PingFang SC', 'Helvetica Neue', Helvetica, 'Hiragino Sans GB', Arial, sans-serif;
}

.register-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.2);
  z-index: 0;
}

/* 16:9 比例的卡片 - 亚克力风格 */
.register-card {
  position: relative;
  z-index: 10;
  width: 900px;
  height: 560px;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-radius: 20px;
  border: none;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
  display: flex;
  overflow: hidden;
  animation: scaleIn 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  transform: translateZ(0);
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95) translateZ(0);
  }
  to {
    opacity: 1;
    transform: scale(1) translateZ(0);
  }
}

/* 左侧品牌区 */
.brand-section {
  flex: 38;
  background: linear-gradient(135deg, rgba(0, 32, 64, 0.2) 0%, rgba(0, 10, 20, 0.3) 100%);
  color: white;
  padding: 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  position: relative;
  border-right: none;
}

.brand-content {
  position: relative;
  z-index: 2;
  text-align: left;
  margin-top: -20px;
}

.logo-area {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: 30px;
}

.logo-text-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.main-title {
  font-size: 40px;
  font-weight: 700;
  letter-spacing: -1px;
  color: #fff;
  margin: 0;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  font-style: italic;
}

.title-line {
  width: 100px;
  height: 3px;
  background: linear-gradient(90deg, #fff 0%, rgba(255, 255, 255, 0.3) 100%);
  margin-top: 15px;
  border-radius: 2px;
}

.sub-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 15px;
  color: rgba(255, 255, 255, 0.95);
  letter-spacing: 2px;
}

.description {
  font-size: 14px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}

.brand-footer {
  position: absolute;
  bottom: 40px;
  left: 40px;
  z-index: 2;
}

.author {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 5px;
}

.contact {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
  opacity: 0.8;
  font-family: Consolas, Monaco, monospace;
  letter-spacing: 1px;
}

/* 右侧表单区 */
.form-section {
  flex: 62;
  background: rgba(255, 255, 255, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
}

.form-wrapper {
  width: 100%;
  max-width: 360px;
}

.form-title {
  font-size: 28px;
  color: #2c3e50;
  margin: 0 0 10px;
  font-weight: 700;
}

.form-subtitle {
  color: #7f8c8d;
  margin-bottom: 30px;
  font-size: 14px;
}

.register-form :deep(.el-input__wrapper) {
  background-color: rgba(255, 255, 255, 0.5) !important;
  background: rgba(255, 255, 255, 0.5) !important;
  box-shadow: none !important;
  border: 1px solid rgba(0,0,0,0.1) !important;
  transition: background-color 0.2s, border-color 0.2s;
  padding: 8px 12px;
  border-radius: 8px;
  height: 42px;
}

.register-form :deep(.el-input__wrapper:hover),
.register-form :deep(.el-input__wrapper.is-focus) {
  background-color: #fff !important;
  background: #fff !important;
  border-color: #3498db !important;
}

.register-form :deep(.el-input__inner) {
  height: 42px;
  color: #2c3e50 !important;
  background: transparent !important;
}

.register-form :deep(.el-input__inner::placeholder) {
  color: #7f8c8d !important;
}

.submit-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  border: none;
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
  transition: transform 0.2s, box-shadow 0.2s;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(52, 152, 219, 0.4);
}

.form-footer {
  text-align: center;
  margin-top: 20px;
}

.has-account {
  color: #7f8c8d;
  font-size: 14px;
}

.login-link {
  color: #3498db;
  font-size: 14px;
  cursor: pointer;
  font-weight: 500;
  margin-left: 5px;
}

.login-link:hover {
  color: #2980b9;
  text-decoration: underline;
}
</style>
