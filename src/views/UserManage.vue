<template>
  <div class="user-manage-container">

    <el-card shadow="never" class="toolbar-card">
      <div class="toolbar-content">
        <el-input
            v-model="searchKeyword"
            placeholder="搜索用户名或姓名..."
            class="search-input"
            clearable
            @clear="loadUsers"
            @keyup.enter="loadUsers"
        >
          <template #append>
            <el-button @click="loadUsers">
              <el-icon><Search /></el-icon> 搜索
            </el-button>
          </template>
        </el-input>

        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增用户
        </el-button>
      </div>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table :data="tableData.content" border stripe v-loading="loading" style="width: 100%; height: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="账号" min-width="120" />
        <el-table-column prop="name" label="姓名" min-width="120" />

        <el-table-column prop="role" label="角色" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.role === 'ADMIN' ? 'danger' : 'primary'">
              {{ scope.row.role === 'ADMIN' ? '管理员' : '普通读者' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="300" fixed="right">
          <template #default="scope">
            <el-button link type="success" size="small" @click="handleViewBorrow(scope.row)">
              <el-icon><List /></el-icon> 借阅记录
            </el-button>
            <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button link type="warning" size="small" @click="handleResetPwd(scope.row.id)">重置密码</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
            background
            layout="total, prev, pager, next"
            :total="tableData.totalElements"
            :page-size="pageSize"
            @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑用户' : '新增用户'" width="400px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="账号">
          <el-input v-model="form.username" :disabled="!!form.id" placeholder="登录账号" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="form.name" placeholder="真实姓名" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.role" placeholder="请选择角色" style="width: 100%">
            <el-option label="普通读者" value="USER" />
            <el-option label="管理员" value="ADMIN" />
          </el-select>
        </el-form-item>
        <el-form-item label="密码" v-if="!form.id">
          <el-input v-model="form.password" placeholder="默认 123456" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveUser">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="borrowDialogVisible" :title="currentUserName + ' 的借阅记录'" width="700px">
      <el-table :data="borrowRecords" border stripe style="width: 100%" max-height="400">
        <el-table-column prop="book.title" label="书名" min-width="150" />
        <el-table-column prop="borrowDate" label="借出时间" width="160">
          <template #default="scope">
            {{ formatTime(scope.row.borrowDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="returnDate" label="归还时间" width="160">
          <template #default="scope">
            <span v-if="scope.row.returnDate">{{ formatTime(scope.row.returnDate) }}</span>
            <span v-else style="color: #E6A23C">未归还</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="scope">
            <el-tag size="small" :type="scope.row.returnDate ? 'success' : 'warning'">
              {{ scope.row.returnDate ? '已还' : '借阅中' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="borrowDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, List } from '@element-plus/icons-vue' // 引入 List 图标
import { getUserList, addUser, updateUser, deleteUser, resetPassword } from '@/api/user'
import { getMyBorrowRecords } from '@/api/borrow' // 引入借阅查询API

const tableData = ref({ content: [], totalElements: 0 })
const loading = ref(false)
const dialogVisible = ref(false)
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// --- 借阅弹窗相关数据 ---
const borrowDialogVisible = ref(false)
const borrowRecords = ref([])
const currentUserName = ref('')

const form = reactive({
  id: null,
  username: '',
  name: '',
  role: 'USER',
  password: ''
})

// 加载用户列表
const loadUsers = async () => {
  loading.value = true
  try {
    const res = await getUserList({
      page: currentPage.value,
      size: pageSize.value,
      search: searchKeyword.value
    })
    tableData.value = res.data
  } catch (error) {
    ElMessage.error('获取用户列表失败')
  } finally {
    loading.value = false
  }
}

const handlePageChange = (page) => {
  currentPage.value = page
  loadUsers()
}

// 保存用户
const saveUser = async () => {
  try {
    if (form.id) {
      await updateUser(form)
      ElMessage.success('更新成功')
    } else {
      await addUser(form)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadUsers()
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '操作失败')
  }
}

// 删除用户
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该用户吗?', '警告', { type: 'warning' })
      .then(async () => {
        await deleteUser(id)
        ElMessage.success('删除成功')
        loadUsers()
      })
}

// 重置密码
const handleResetPwd = (id) => {
  ElMessageBox.confirm('确定要将密码重置为 123456 吗?', '提示', { type: 'warning' })
      .then(async () => {
        await resetPassword(id)
        ElMessage.success('重置成功，新密码：123456')
      })
}

// 👇 新增：点击“借阅记录”按钮
const handleViewBorrow = async (row) => {
  currentUserName.value = row.name || row.username // 弹窗标题显示人名
  try {
    // 调用后端接口，传入该行的用户ID
    const res = await getMyBorrowRecords(row.id)
    borrowRecords.value = res.data
    borrowDialogVisible.value = true // 打开弹窗
  } catch (error) {
    ElMessage.error('获取借阅记录失败')
  }
}

// 格式化时间
const formatTime = (timeStr) => {
  if (!timeStr) return ''
  return timeStr.replace('T', ' ').substring(0, 19)
}

const handleAdd = () => {
  form.id = null
  form.username = ''
  form.name = ''
  form.role = 'USER'
  form.password = ''
  dialogVisible.value = true
}

const handleEdit = (row) => {
  Object.assign(form, row)
  form.password = null
  dialogVisible.value = true
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.user-manage-container {
  padding: 20px;
  height: calc(100vh - 100px);
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.toolbar-card, .table-card { border: none; }
.toolbar-content { display: flex; justify-content: space-between; }
.search-input { width: 300px; }
.pagination-container { margin-top: 15px; display: flex; justify-content: flex-end; }
</style>