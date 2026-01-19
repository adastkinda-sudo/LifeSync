<template>
  <div class="finance-page">
    <h2 class="page-title">记账明细</h2>

    <!-- 记账表单 -->
    <el-card class="record-form-card">
      <el-form :model="recordForm" label-width="80px" size="default">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="类型">
              <el-radio-group v-model="recordForm.type">
                <el-radio :label="1">支出</el-radio>
                <el-radio :label="2">收入</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="分类">
              <el-select v-model="recordForm.category_id" placeholder="请选择分类" style="width: 100%">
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
                v-model="recordForm.amount"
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
                v-model="recordForm.date"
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
              <el-input v-model="recordForm.note" placeholder="备注信息" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item>
              <el-button type="primary" @click="handleAddRecord" :loading="adding">
              添加记录
            </el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <!-- 分类管理 -->
    <el-card class="category-card">
      <template #header>
        <div class="card-header">
          <span>分类管理</span>
          <el-button type="primary" size="small" @click="showAddCategoryDialog = true">
            添加分类
          </el-button>
        </div>
      </template>
      <el-tag
        v-for="cat in categories"
        :key="cat.id"
        :type="cat.type === 1 ? 'danger' : 'success'"
        style="margin: 5px"
        closable
        @close="handleDeleteCategory(cat)"
        :disable-transitions="false"
      >
        {{ cat.name }}
      </el-tag>
    </el-card>

    <!-- 记录列表 -->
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
            @change="fetchRecords"
            style="width: 150px"
          />
        </div>
      </template>
      <el-table :data="records" style="width: 100%">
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
            <el-button type="text" @click="handleEditRecord(row)">编辑</el-button>
            <el-button type="text" danger @click="handleDeleteRecord(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加分类对话框 -->
    <el-dialog v-model="showAddCategoryDialog" title="添加分类" width="400px">
      <el-form :model="categoryForm" label-width="80px">
        <el-form-item label="分类名称">
          <el-input v-model="categoryForm.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="类型">
          <el-radio-group v-model="categoryForm.type">
            <el-radio :label="1">支出</el-radio>
            <el-radio :label="2">收入</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddCategoryDialog = false">取消</el-button>
        <el-button type="primary" @click="handleAddCategory">确定</el-button>
      </template>
    </el-dialog>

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
        <el-button type="primary" @click="handleUpdateRecord">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/utils/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()

const categories = ref([])
const records = ref([])
const selectedMonth = ref('')
const adding = ref(false)
const showAddCategoryDialog = ref(false)
const showEditDialog = ref(false)
const editingRecordId = ref(null)

// 获取本地日期（YYYY-MM-DD 格式，避免时区问题）
const getLocalDate = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const recordForm = reactive({
  type: 1,
  category_id: null,
  amount: null,
  date: getLocalDate(),
  note: ''
})

const categoryForm = reactive({
  name: '',
  type: 1
})

const editForm = reactive({
  type: 1,
  category_id: null,
  amount: null,
  date: '',
  note: ''
})

const filteredCategories = computed(() => {
  return categories.value.filter(cat => cat.type === recordForm.type)
})

const editFilteredCategories = computed(() => {
  return categories.value.filter(cat => cat.type === editForm.type)
})

const fetchCategories = async () => {
  try {
    const response = await api.get('/category')
    categories.value = response.data.categories
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

const fetchRecords = async () => {
  try {
    const params = {}
    if (selectedMonth.value) {
      const [year, month] = selectedMonth.value.split('-')
      params.year = year
      params.month = month
    }
    const response = await api.get('/finance', { params })
    records.value = response.data.records
  } catch (error) {
    console.error('获取记录失败:', error)
  }
}

const handleAddRecord = async () => {
  if (!recordForm.category_id || !recordForm.amount) {
    ElMessage.warning('请填写完整信息')
    return
  }

  adding.value = true
  try {
    console.log('添加记录，发送数据:', recordForm)
    console.log('日期值:', recordForm.date)
    await api.post('/finance', recordForm)
    ElMessage.success('添加成功')
    // 重置表单
    recordForm.category_id = null
    recordForm.amount = null
    recordForm.note = ''
    fetchRecords()
  } catch (error) {
    console.error('添加记录失败:', error)
  } finally {
    adding.value = false
  }
}

const handleEditRecord = (row) => {
  editingRecordId.value = row.id
  editForm.type = row.type
  editForm.category_id = row.category_id
  editForm.amount = parseFloat(row.amount)
  editForm.date = row.date
  editForm.note = row.note || ''
  showEditDialog.value = true
}

const handleUpdateRecord = async () => {
  try {
    // 确保日期格式正确（YYYY-MM-DD）
    let dateValue = editForm.date
    if (dateValue && dateValue.includes('T')) {
      // 如果是 ISO 格式，只取日期部分
      dateValue = dateValue.split('T')[0]
    }
    
    // 只发送后端需要的字段，不包括 type（type 不是 records 表的字段）
    const updateData = {
      category_id: editForm.category_id,
      amount: parseFloat(editForm.amount),
      date: dateValue,
      note: editForm.note || ''
    }
    console.log('更新记录，发送数据:', updateData)
    console.log('记录ID:', editingRecordId.value)
    await api.put(`/finance/${editingRecordId.value}`, updateData)
    ElMessage.success('更新成功')
    showEditDialog.value = false
    fetchRecords()
  } catch (error) {
    console.error('更新记录失败:', error)
    console.error('错误详情:', error.response?.data)
    ElMessage.error(error.response?.data?.message || '更新失败')
  }
}

const handleDeleteRecord = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除这条记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await api.delete(`/finance/${row.id}`)
    ElMessage.success('删除成功')
    fetchRecords()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除记录失败:', error)
    }
  }
}

const handleAddCategory = async () => {
  if (!categoryForm.name) {
    ElMessage.warning('请输入分类名称')
    return
  }

  try {
    await api.post('/category', categoryForm)
    ElMessage.success('添加成功')
    showAddCategoryDialog.value = false
    categoryForm.name = ''
    fetchCategories()
  } catch (error) {
    console.error('添加分类失败:', error)
  }
}

const handleDeleteCategory = async (cat) => {
  if (cat.user_id === 0) {
    ElMessage.warning('不能删除系统默认分类')
    return
  }

  try {
    await ElMessageBox.confirm('确定要删除这个分类吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await api.delete(`/category/${cat.id}`)
    ElMessage.success('删除成功')
    fetchCategories()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除分类失败:', error)
    }
  }
}

// 格式化日期显示
const formatDate = (dateString) => {
  if (!dateString) return ''
  // 如果是 ISO 格式，只取日期部分
  if (dateString.includes('T')) {
    return dateString.split('T')[0]
  }
  return dateString
}

onMounted(() => {
  fetchCategories()
  fetchRecords()
  
  // 检查是否有任务参数
  const taskParam = route.query.task
  if (taskParam) {
    recordForm.note = decodeURIComponent(taskParam)
  }
})
</script>

<style scoped>
.finance-page {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: #333;
}

.record-form-card,
.category-card,
.records-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.expense {
  color: #f56c6c;
}

.income {
  color: #67c23a;
}
</style>
