<template>
  <el-card class="add-task-card">
    <el-form :model="form" :inline="true" size="default">
      <el-form-item label="任务标题">
        <el-input
          v-model="form.title"
          placeholder="请输入任务标题"
          style="width: 300px"
        />
      </el-form-item>
      <el-form-item label="截止日期">
        <el-date-picker
          v-model="form.deadline"
          type="datetime"
          placeholder="选择截止日期"
          format="YYYY-MM-DD HH:mm"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      <el-form-item label="重要程度">
        <el-select v-model="form.priority" placeholder="选择重要程度" style="width: 120px">
          <el-option label="普通" :value="0" />
          <el-option label="重要" :value="1" />
          <el-option label="紧急" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSubmit" :loading="loading">
          添加任务
        </el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup>
import { reactive } from 'vue'

defineProps({
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['submit'])

const form = reactive({
  title: '',
  deadline: null,
  priority: 0
})

const handleSubmit = () => {
  emit('submit', { ...form })
}

// 暴露重置方法
const resetForm = () => {
  form.title = ''
  form.deadline = null
  form.priority = 0
}

defineExpose({ resetForm })
</script>

<style scoped>
.add-task-card {
  margin-bottom: 20px;
  background: var(--card-bg);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
}

:deep(.el-form-item__label) {
  color: var(--text-secondary);
}

:deep(.el-input__wrapper) {
  background: var(--card-bg);
}

:deep(.el-input__inner) {
  color: var(--text-primary);
}
</style>
