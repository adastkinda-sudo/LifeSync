<template>
  <el-card class="record-form-card">
    <el-form :model="form" label-width="80px" size="default">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="类型">
            <el-radio-group v-model="form.type" @change="handleTypeChange">
              <el-radio :label="1">支出</el-radio>
              <el-radio :label="2">收入</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="分类">
            <el-select 
              v-model="form.category_id" 
              placeholder="请选择分类" 
              style="width: 100%"
              class="theme-select"
              popper-class="theme-select-dropdown"
            >
              <el-option
                v-for="cat in filteredCategories"
                :key="cat.id"
                :label="cat.name"
                :value="cat.id"
              >
                <span>{{ cat.name }}</span>
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="金额">
            <el-input-number
              v-model="form.amount"
              :precision="2"
              :min="0.01"
              placeholder="金额"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="日期">
            <el-date-picker
              v-model="form.date"
              type="date"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="18">
          <el-form-item label="备注">
            <el-input v-model="form.note" placeholder="备注信息" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item>
            <el-button type="primary" @click="handleSubmit" :loading="loading">
              添加记录
            </el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </el-card>
</template>

<script setup>
import { reactive, computed, watch } from 'vue'
import { useFormat } from '@/composables'

const props = defineProps({
  categories: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  initialNote: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['submit'])

const { getLocalDate } = useFormat()

const form = reactive({
  type: 1,
  category_id: null,
  amount: null,
  date: getLocalDate(),
  note: props.initialNote
})

// 监听 initialNote 变化
watch(() => props.initialNote, (newVal) => {
  if (newVal) {
    form.note = newVal
  }
})

const filteredCategories = computed(() => {
  return props.categories.filter(cat => cat.type === form.type)
})

const handleTypeChange = () => {
  // 切换类型时清空分类选择
  form.category_id = null
}

const handleSubmit = () => {
  emit('submit', { ...form })
}

// 暴露重置方法给父组件
const resetForm = () => {
  form.category_id = null
  form.amount = null
  form.note = ''
}

defineExpose({ resetForm })
</script>

<style scoped>
.record-form-card {
  margin-bottom: 20px;
  background: var(--card-bg) !important;
  border: 1px solid var(--glass-border) !important;
  border-radius: 16px;
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
}

:deep(.el-card__body) {
  background: transparent !important;
}

:deep(.el-form-item__label) {
  color: var(--text-secondary);
}

/* 输入框样式 */
:deep(.el-input__wrapper) {
  background: var(--card-bg) !important;
  box-shadow: 0 0 0 1px var(--divider-color) inset !important;
}

:deep(.el-input__inner) {
  color: var(--text-primary) !important;
  background: transparent !important;
}

:deep(.el-input__inner::placeholder) {
  color: var(--text-muted);
}

/* 数字输入框 */
:deep(.el-input-number) {
  background: transparent;
}

:deep(.el-input-number .el-input__wrapper) {
  background: var(--card-bg) !important;
  box-shadow: 0 0 0 1px var(--divider-color) inset !important;
}

:deep(.el-input-number__decrease),
:deep(.el-input-number__increase) {
  background: var(--card-header-bg) !important;
  color: var(--text-secondary) !important;
  border-color: var(--divider-color) !important;
}

/* 选择器 - 强制深色样式 */
.theme-select :deep(.el-input__wrapper) {
  background: var(--card-bg) !important;
  background-color: var(--card-bg) !important;
  box-shadow: 0 0 0 1px var(--divider-color) inset !important;
}

.theme-select :deep(.el-input__inner) {
  color: var(--text-primary) !important;
  background: transparent !important;
  background-color: transparent !important;
}

.theme-select :deep(.el-input__suffix),
.theme-select :deep(.el-select__suffix) {
  color: var(--text-secondary) !important;
}

:deep(.el-radio__label) {
  color: var(--text-primary);
}
</style>

<!-- 全局下拉框样式 -->
<style>
.theme-select-dropdown {
  background: rgba(30, 41, 59, 0.95) !important;
  background-color: rgba(30, 41, 59, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
}

.theme-select-dropdown .el-select-dropdown__item {
  color: #e2e8f0 !important;
}

.theme-select-dropdown .el-select-dropdown__item:hover,
.theme-select-dropdown .el-select-dropdown__item.hover {
  background: rgba(96, 165, 250, 0.15) !important;
}
</style>
