<template>
  <div class="settings-page">
    <h2 class="page-title">个人设置</h2>

    <el-card>
      <template #header>
        <span>账户信息</span>
      </template>
      <el-form :model="userInfo" label-width="120px" style="max-width: 500px">
        <el-form-item label="用户名">
          <el-input v-model="userInfo.username" disabled />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="userInfo.email" placeholder="未设置" disabled />
        </el-form-item>
        <el-form-item label="注册时间">
          <el-input :value="formatDate(userInfo.created_at)" disabled />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card style="margin-top: 20px">
      <template #header>
        <span>修改密码</span>
      </template>
      <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="120px" style="max-width: 500px">
        <el-form-item label="当前密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认新密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleChangePassword" :loading="changingPassword">
            修改密码
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const passwordFormRef = ref(null)
const changingPassword = ref(false)

const userInfo = reactive({
  username: '',
  email: '',
  created_at: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return

  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      changingPassword.value = true
      // 这里应该调用修改密码的API，但后端还没有实现
      // 暂时只显示提示
      setTimeout(() => {
        ElMessage.info('修改密码功能待实现')
        changingPassword.value = false
        passwordForm.oldPassword = ''
        passwordForm.newPassword = ''
        passwordForm.confirmPassword = ''
      }, 1000)
    }
  })
}

onMounted(async () => {
  await userStore.fetchUserInfo()
  if (userStore.user) {
    userInfo.username = userStore.user.username
    userInfo.email = userStore.user.email || ''
    userInfo.created_at = userStore.user.created_at
  }
})
</script>

<style scoped>
.settings-page {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: var(--text-primary);
  font-weight: 700;
  font-size: 28px;
}

/* 卡片样式 */
:deep(.el-card) {
  background: var(--card-bg);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  box-shadow: 0 8px 32px var(--glass-shadow);
}

:deep(.el-card__header) {
  border-bottom: 1px solid var(--divider-color);
  background: var(--card-header-bg);
  color: var(--text-primary);
  font-weight: 600;
}

:deep(.el-card__body) {
  color: var(--text-primary);
}

/* 表单样式 */
:deep(.el-form-item__label) {
  color: var(--text-secondary);
}

:deep(.el-input__wrapper) {
  background: var(--card-bg);
  border: 1px solid var(--divider-color);
}

:deep(.el-input__inner) {
  color: var(--text-primary);
}

:deep(.el-input.is-disabled .el-input__wrapper) {
  background: var(--card-header-bg);
}

:deep(.el-input.is-disabled .el-input__inner) {
  color: var(--text-muted);
}
</style>
