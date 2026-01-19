<template>
  <div class="login-container">
    <div class="login-backdrop"></div>
    <div class="login-card">
      <!-- 左侧品牌展示区 -->
      <div class="brand-section">
        <div class="brand-content">
          <div class="logo-area">
            <div class="logo-text-wrapper">
              <h1 class="main-title">LifeSync</h1>
              <div class="title-line"></div>
            </div>
          </div>
          <h2 class="sub-title">让生活井井有条</h2>
          <p class="description">
            不管是财务规划还是日常琐事，<br>
            LifeSync 都是您最得力的数字助手。
          </p>
        </div>
        <div class="brand-footer">
          <div class="author">Developed by Adastkinda</div>
          <div class="contact">zzhhui@mail.ecust.edu.cn</div>
        </div>
      </div>
      
      <!-- 右侧登录表单区 -->
      <div class="form-section">
        <div class="form-wrapper">
          <h3 class="form-title">欢迎回来</h3>
          <p class="form-subtitle">请登录您的账号以继续</p>
          
          <el-form :model="form" :rules="rules" ref="formRef" class="login-form" size="large">
            <el-form-item prop="username">
              <el-input
                v-model="form.username"
                placeholder="用户名 / 邮箱"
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
                @keyup.enter="handleLogin"
                class="custom-input"
              />
            </el-form-item>
            
            
            <el-form-item>
              <el-button
                type="primary"
                :loading="loading"
                @click="handleLogin"
                class="submit-btn"
                round
              >
                立即登录
              </el-button>
            </el-form-item>
            
            <div class="form-footer">
              <span class="no-account">还没有账号？</span>
              <a class="register-link" @click.prevent="$router.push('/register')">免费注册</a>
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
import { User, Lock } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const result = await userStore.login(form.username, form.password)
        
        if (result.success) {
          ElMessage.success('欢迎回来！')
          router.push('/')
        } else {
          ElMessage.error(result.message || '登录失败，请检查用户名或密码')
        }
      } catch (error) {
        ElMessage.error('登录发生错误，请稍后重试')
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-container {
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

.login-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.2); /* 稍微加深遮罩，移除模糊以提升性能 */
  z-index: 0;
}

/* 16:9 比例的卡片 - 亚克力风格 */
.login-card {
  position: relative;
  z-index: 10;
  width: 900px; /* 缩小尺寸 */
  height: 506px; /* 保持 16:9 比例 */
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-radius: 20px;
  border: none;
  /* 简化阴影，移除内发光，避免边缘杂色 */
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
  display: flex;
  overflow: hidden;
  animation: scaleIn 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  /* 开启硬件加速，优化渲染 */
  transform: translateZ(0);
}

/* 左侧品牌区 - 深蓝磨砂玻璃，增加渐变深度 */
.brand-section {
  flex: 38; /* 黄金分割比例 38% */
  /* 调整为更通透的渐变，增强整体磨砂感 */
  background: linear-gradient(135deg, rgba(0, 32, 64, 0.2) 0%, rgba(0, 10, 20, 0.3) 100%);
  /* 移除单独的模糊滤镜，复用父容器的模糊，或者保留轻微模糊 */
  /* backdrop-filter: blur(10px); */
  color: white;
  padding: 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  position: relative;
  border-right: none;
}

/* 移除了 ::before 动画层，解决卡顿问题并消除边缘描边风险 */

.brand-content {
  position: relative;
  z-index: 2;
  text-align: left;
  /* 下调标题位置，寻找中庸平衡点 */
  transform: translateY(-35px);
}

.logo-area {
  /* 减少下边距，让下方文字上移 */
  margin-bottom: 100px;
}

.logo-text-wrapper {
  display: inline-block;
  width: max-content;
  /* 防止斜体字 y 的尾巴被切掉，增加一点内边距 */
  padding: 5px;
  margin: -5px;
}

.main-title {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif;
  font-size: 48px;
  font-weight: 800;
  font-style: italic;
  margin: 0;
  letter-spacing: -1px;
  /* 增加行高，防止文字底部被切 */
  line-height: 1.3;
  background: linear-gradient(180deg, #ffffff 0%, #e0e6ed 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  /* 调整阴影位置，避免看起来像截断 */
  text-shadow: 0 5px 15px rgba(0,0,0,0.15);
  /* 确保文字完整显示 */
  padding-bottom: 5px;
}

.title-line {
  width: 100%;
  height: 4px;
  background: rgba(255, 255, 255, 0.9);
  /* 稍微减少上边距，因为行高增加了 */
  margin-top: 5px;
  border-radius: 2px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

.sub-title {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 2px;
  margin: 0 0 20px 0; /* 稍微增加一点间距 */
  opacity: 0.95;
  text-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.description {
  /* 放大字体 */
  font-size: 16px; 
  /* 增加行高 */
  line-height: 2.2; 
  opacity: 0.9;
  font-weight: 700;
  /* 略微增加字间距 */
  letter-spacing: 1.5px;
  margin-top: 10px;
  text-shadow: 0 1px 4px rgba(0,0,0,0.1);
}

.brand-footer {
  position: absolute;
  bottom: 30px;
  left: 40px;
  font-size: 12px;
  opacity: 0.7;
  line-height: 1.6; /* 增加行间距 */
}

.brand-footer .author {
  font-weight: 500;
}

.brand-footer .contact {
  opacity: 0.8;
  font-family: Consolas, Monaco, monospace;
  letter-spacing: 1px; /* 增加字间距，让邮箱看起来不那么拥挤 */
  margin-top: 4px; /* 增加与上一行的距离 */
}

/* 右侧表单区 - 保持浅色磨砂 */
.form-section {
  flex: 62; /* 黄金分割比例 62% */
  background: rgba(255, 255, 255, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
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
  margin-bottom: 35px;
  font-size: 14px;
}

.login-form :deep(.el-input__wrapper) {
  background-color: rgba(255, 255, 255, 0.5) !important;
  background: rgba(255, 255, 255, 0.5) !important;
  box-shadow: none !important;
  border: 1px solid rgba(0,0,0,0.1) !important;
  /* 只过渡必要的属性，避免 all 导致的性能问题 */
  transition: background-color 0.2s, border-color 0.2s;
  padding: 8px 12px;
  border-radius: 8px;
  height: 42px;
  /* 强制硬件加速 */
  will-change: background-color, border-color;
}

.login-form :deep(.el-input__wrapper:hover),
.login-form :deep(.el-input__wrapper.is-focus) {
  background-color: #fff !important;
  background: #fff !important;
  border-color: #3498db !important;
  /* 移除 box-shadow 过渡，改用简单的边框 */
}

.login-form :deep(.el-input__inner) {
  height: 42px;
  color: #2c3e50 !important;
  background: transparent !important;
}

.login-form :deep(.el-input__inner::placeholder) {
  color: #7f8c8d !important;
}

.login-form :deep(.el-checkbox__label) {
  color: #2c3e50 !important;
}

.submit-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
  /* 经典的蓝色渐变 */
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  border: none;
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
  transition: transform 0.2s, box-shadow 0.2s;
  margin-top: 10px;
}

.submit-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(52, 152, 219, 0.4);
  background: linear-gradient(135deg, #5dade2 0%, #3498db 100%);
}

.submit-btn:active {
  transform: translateY(0);
}

.remember-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.form-footer {
  text-align: center;
  margin-top: 25px;
  font-size: 14px;
}

.no-account {
  color: #909399;
}

.register-link {
  color: #409eff;
  margin-left: 5px;
  cursor: pointer;
  font-weight: 600;
  text-decoration: none;
}

.register-link:hover {
  text-decoration: underline;
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes particleRotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@media (max-width: 1024px) {
  .login-card {
    width: 90%;
    height: auto;
    min-height: 500px;
    flex-direction: column;
  }
  .brand-section {
    padding: 40px;
    flex: 0 0 auto;
  }
  .form-section {
    padding: 40px;
  }
  .main-title {
    font-size: 32px;
  }
  .sub-title {
    font-size: 20px;
  }
}
</style>
