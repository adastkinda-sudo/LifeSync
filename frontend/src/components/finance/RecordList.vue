<template>
  <el-card class="records-card">
    <template #header>
      <div class="card-header">
        <span>记录列表</span>
        <el-date-picker
          v-model="selectedMonth"
          type="month"
          placeholder="选择月份"
          format="YYYY-MM"
          value-format="YYYY-MM"
          @change="handleMonthChange"
          style="width: 150px"
        />
      </div>
    </template>

    <!-- Loading 状态 -->
    <el-skeleton v-if="loading" :rows="5" animated />

    <!-- 空状态 -->
    <EmptyState v-else-if="records.length === 0" icon="📝" text="暂无账单记录" />

    <!-- 记录表格 -->
    <el-table v-else :data="records" style="width: 100%">
      <el-table-column prop="date" label="日期" width="120">
        <template #default="{ row }">
          {{ formatDate(row.date) }}
        </template>
      </el-table-column>
      <el-table-column prop="category_name" label="分类" width="120" />
      <el-table-column prop="amount" label="金额" width="120">
        <template #default="{ row }">
          <span :class="row.type === 1 ? 'expense' : 'income'">
            {{ row.type === 1 ? '-' : '+' }}¥{{ parseFloat(row.amount).toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="note" label="备注" />
      <el-table-column label="操作" width="150">
        <template #default="{ row }">
          <el-button type="text" @click="handleEdit(row)">编辑</el-button>
          <el-button type="text" style="color: #f56c6c" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <!-- 编辑记录对话框 -->
  <el-dialog v-model="showEditDialog" title="编辑记录" width="500px">
    <el-form :model="editForm" label-width="80px">
      <el-form-item label="类型">
        <el-radio-group v-model="editForm.type">
          <el-radio :label="1">支出</el-radio>
          <el-radio :label="2">收入</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="分类">
        <el-select v-model="editForm.category_id" placeholder="请选择分类" style="width: 100%">
          <el-option
            v-for="cat in editFilteredCategories"
            :key="cat.id"
            :label="cat.name"
            :value="cat.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="金额">
        <el-input-number
          v-model="editForm.amount"
          :precision="2"
          :min="0.01"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="日期">
        <el-date-picker
          v-model="editForm.date"
          type="date"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="editForm.note" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="showEditDialog = false">取消</el-button>
      <el-button type="primary" @click="handleUpdate">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useFormat, useConfirmDialog } from '@/composables'
import { EmptyState } from '@/components/common'

const props = defineProps({
  records: {
    type: Array,
    default: () => []
  },
  categories: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['filter', 'edit', 'delete'])

const { formatDate } = useFormat()
const { confirmDelete } = useConfirmDialog()

const selectedMonth = ref('')
const showEditDialog = ref(false)
const editingRecordId = ref(null)

const editForm = reactive({
  type: 1,
  category_id: null,
  amount: null,
  date: '',
  note: ''
})

const editFilteredCategories = computed(() => {
  return props.categories.filter(cat => cat.type === editForm.type)
})

const handleMonthChange = () => {
  emit('filter', selectedMonth.value)
}

const handleEdit = (row) => {
  editingRecordId.value = row.id
  editForm.type = row.type
  editForm.category_id = row.category_id
  editForm.amount = parseFloat(row.amount)
  editForm.date = formatDate(row.date)
  editForm.note = row.note || ''
  showEditDialog.value = true
}

const handleUpdate = () => {
  // 确保日期格式正确
  let dateValue = editForm.date
  if (dateValue && dateValue.includes('T')) {
    dateValue = dateValue.split('T')[0]
  }
  
  emit('edit', {
    id: editingRecordId.value,
    category_id: editForm.category_id,
    amount: parseFloat(editForm.amount),
    date: dateValue,
    note: editForm.note || ''
  })
  showEditDialog.value = false
}

const handleDelete = async (row) => {
  const confirmed = await confirmDelete('这条记录')
  if (confirmed) {
    emit('delete', row)
  }
}
</script>

<style scoped>
.records-card {
  margin-bottom: 20px;
  background: var(--card-bg);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
}

:deep(.el-card__header) {
  border-bottom: 1px solid var(--divider-color);
  background: var(--card-header-bg);
  color: var(--text-primary);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-primary);
}

/* 表格样式 */
:deep(.el-table) {
  background: transparent !important;
  color: var(--text-primary);
  --el-table-border-color: var(--divider-color);
}

:deep(.el-table th.el-table__cell) {
  background: var(--card-header-bg) !important;
  color: var(--text-primary);
  border-bottom: 1px solid var(--divider-color) !important;
}

:deep(.el-table tr) {
  background: transparent !important;
}

:deep(.el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell) {
  background: var(--accent-light) !important;
}

:deep(.el-table td.el-table__cell) {
  border-bottom: 1px solid var(--divider-color) !important;
  color: var(--text-primary);
}

:deep(.el-table__inner-wrapper::before),
:deep(.el-table--border::after),
:deep(.el-table--group::after) {
  background-color: var(--divider-color) !important;
}

:deep(.el-table--border .el-table__inner-wrapper::after) {
  background-color: var(--divider-color) !important;
}

:deep(.el-table__border-left-patch),
:deep(.el-table__border-bottom-patch) {
  background-color: var(--divider-color) !important;
}

.expense {
  color: var(--expense-color);
}

.income {
  color: var(--income-color);
}
</style>
