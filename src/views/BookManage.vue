<template>
  <div style="padding: 20px;">
    <div style="margin-bottom: 20px; display: flex; justify-content: space-between;">
      <div style="display: flex; gap: 10px;">
        <el-input
            v-model="search"
            placeholder="请输入书名或ISBN搜索..."
            style="width: 300px;"
            clearable
            @clear="loadBooks"
            @keyup.enter="loadBooks"
        />
        <el-button type="primary" icon="Search" @click="loadBooks">搜索</el-button>
      </div>

      <el-button v-if="isAdmin" type="success" icon="Plus" @click="handleAdd">新增图书</el-button>
    </div>

    <el-card shadow="never">
      <el-table :data="tableData.content" border stripe style="width: 100%">

        <el-table-column prop="isbn" label="ISBN" width="130" show-overflow-tooltip />
        <el-table-column prop="title" label="书名" min-width="150" show-overflow-tooltip />
        <el-table-column prop="author" label="作者" width="120" show-overflow-tooltip />
        <el-table-column prop="publisher" label="出版社" width="140" show-overflow-tooltip />
        <el-table-column prop="location" label="馆藏位置" width="110" sortable />

        <el-table-column label="状态" width="80" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)">{{ scope.row.status }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column label="价格" width="80">
          <template #default="scope">
            <span style="color: #F56C6C">¥{{ scope.row.price }}</span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template #default="scope">

            <div v-if="isAdmin">
              <el-button link type="primary" size="small" @click="handleView(scope.row)">详情</el-button>
              <el-button link type="warning" size="small" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button link type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
            </div>

            <div v-else>
              <el-button link type="primary" size="small" @click="handleView(scope.row)">详情</el-button>

              <el-button
                  type="success"
                  size="small"
                  :disabled="scope.row.status !== '可借'"
                  @click="handleBorrow(scope.row)"
              >
                {{ scope.row.status === '可借' ? '借阅' : '不可借' }}
              </el-button>
            </div>

          </template>
        </el-table-column>
      </el-table>

      <div style="margin-top: 20px; display: flex; justify-content: flex-end;">
        <el-pagination
            background
            layout="total, prev, pager, next, jumper"
            :total="tableData.totalElements"
            :page-size="pageSize"
            @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="500px"
        align-center
    >
      <el-form :model="form" label-width="80px" :disabled="isViewMode">
        <el-form-item label="ISBN">
          <el-input v-model="form.isbn" placeholder="例如：9787..." />
        </el-form-item>
        <el-form-item label="书名">
          <el-input v-model="form.title" placeholder="请输入书名" />
        </el-form-item>
        <el-form-item label="作者">
          <el-input v-model="form.author" />
        </el-form-item>
        <el-form-item label="出版社">
          <el-input v-model="form.publisher" />
        </el-form-item>
        <el-form-item label="价格">
          <el-input-number v-model="form.price" :precision="2" :step="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="馆藏位置">
          <el-input v-model="form.location" placeholder="例如：A区-01架" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="可借" value="可借" />
            <el-option label="已借" value="已借" />
            <el-option label="维护" value="维护" />
            <el-option label="丢失" value="丢失" />
          </el-select>
        </el-form-item>
        <el-form-item label="出版日期">
          <el-date-picker v-model="form.publishDate" type="date" placeholder="选择日期" style="width: 100%" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">{{ isViewMode ? '关闭' : '取消' }}</el-button>
          <el-button v-if="!isViewMode" type="primary" @click="submitForm">确定保存</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { getBookList, saveBook, deleteBook } from '@/api/book'
import { borrowBook } from '@/api/borrow'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'

// --- 基础数据 ---
const role = localStorage.getItem('userRole')
const isAdmin = computed(() => role === 'ADMIN')
const search = ref('')
const tableData = ref({ content: [], totalElements: 0 })
const currentPage = ref(1)
const pageSize = ref(15)

// --- 弹窗相关 ---
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isViewMode = ref(false)
const form = reactive({
  id: null,
  isbn: '',
  title: '',
  author: '',
  publisher: '',
  location: '',
  status: '可借',
  price: 0,
  publishDate: ''
})

// 加载列表
const loadBooks = async () => {
  try {
    const res = await getBookList({
      page: currentPage.value,
      size: pageSize.value,
      search: search.value
    })
    tableData.value = res.data
  } catch (error) {
    ElMessage.error('加载图书失败')
  }
}

const handlePageChange = (page) => {
  currentPage.value = page
  loadBooks()
}

// --- 管理员操作 ---
const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新增图书'
  isViewMode.value = false
  dialogVisible.value = true
}

const handleEdit = (row) => {
  Object.assign(form, row)
  dialogTitle.value = '编辑图书信息'
  isViewMode.value = false
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要删除图书《${row.title}》吗？此操作不可恢复。`, '警告', {
    confirmButtonText: '确定删除',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteBook(row.id)
      ElMessage.success('删除成功')
      loadBooks()
    } catch (error) {
      ElMessage.error('删除失败，可能该书有未完成的借阅记录')
    }
  })
}

// 提交保存
const submitForm = async () => {
  try {
    await saveBook(form)
    ElMessage.success(form.id ? '修改成功' : '新增成功')
    dialogVisible.value = false
    loadBooks()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// --- 通用/普通用户操作 ---

// 1. 查看详情 (管理员和普通用户通用)
const handleView = (row) => {
  Object.assign(form, row)
  dialogTitle.value = '图书详情'
  isViewMode.value = true // 开启只读模式
  dialogVisible.value = true
}

// 2. 借阅图书
const handleBorrow = (row) => {
  const userId = localStorage.getItem('userId')
  if (!userId) return ElMessage.warning('请先登录')

  ElMessageBox.confirm(`确定要借阅《${row.title}》吗？`, '借阅确认', { type: 'info' })
      .then(async () => {
        try {
          await borrowBook({ userId: userId, bookId: row.id })
          ElMessage.success('借阅成功')
          loadBooks()
        } catch (error) {
          ElMessage.error(error.response?.data?.message || '借阅失败')
        }
      })
}

// --- 辅助 ---
const resetForm = () => {
  form.id = null
  form.isbn = ''
  form.title = ''
  form.author = ''
  form.publisher = ''
  form.location = ''
  form.status = '可借'
  form.price = 0
  form.publishDate = ''
}

const getStatusTag = (status) => {
  const map = { '可借': 'success', '已借': 'warning', '维护': 'info', '丢失': 'danger' }
  return map[status] || 'info'
}

onMounted(() => {
  loadBooks()
})
</script>