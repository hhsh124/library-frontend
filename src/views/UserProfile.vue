<template>
  <div style="padding: 20px;">
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>👤 个人信息</span>
            </div>
          </template>

          <el-form :model="form" label-width="80px" style="margin-top: 20px;">
            <el-form-item label="用户ID">
              <el-input v-model="form.id" disabled />
            </el-form-item>
            <el-form-item label="账号">
              <el-input v-model="form.username" disabled />
            </el-form-item>
            <el-form-item label="角色">
              <el-tag>{{ role === 'ADMIN' ? '管理员' : '普通读者' }}</el-tag>
            </el-form-item>

            <el-form-item label="姓名">
              <el-input v-model="form.name" />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="handleSaveInfo">保存基本信息</el-button>
              <el-button type="warning" @click="dialogVisible = true">修改密码</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="dialogVisible" title="🔒 修改密码" width="400px">
      <el-form :model="pwdForm" :rules="rules" ref="pwdFormRef" label-width="100px">

        <el-form-item label="原密码" prop="oldPwd">
          <el-input v-model="pwdForm.oldPwd" type="password" show-password placeholder="请输入当前密码" />
        </el-form-item>

        <el-form-item label="新密码" prop="newPwd">
          <el-input v-model="pwdForm.newPwd" type="password" show-password placeholder="请输入新密码" />
        </el-form-item>

        <el-form-item label="确认新密码" prop="confirmPwd">
          <el-input v-model="pwdForm.confirmPwd" type="password" show-password placeholder="请再次输入新密码" />
        </el-form-item>

      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitChangePwd">确认修改</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserList, updateUser, changePassword } from '@/api/user'
import { useRouter } from 'vue-router'

const router = useRouter()
const role = localStorage.getItem('userRole')
const userId = localStorage.getItem('userId')

// --- 基本信息表单 ---
const form = reactive({
  id: null,
  username: '',
  name: '',
  role: ''
})

// --- 修改密码表单 ---
const dialogVisible = ref(false)
const pwdFormRef = ref(null)
const pwdForm = reactive({
  oldPwd: '',
  newPwd: '',
  confirmPwd: ''
})

// --- 密码校验规则 ---
const validatePass2 = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== pwdForm.newPwd) {
    callback(new Error('两次输入密码不一致!'))
  } else {
    callback()
  }
}

const rules = reactive({
  oldPwd: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPwd: [{ required: true, message: '请输入新密码', trigger: 'blur' }, { min: 3, message: '密码长度不能少于3位', trigger: 'blur' }],
  confirmPwd: [{ validator: validatePass2, trigger: 'blur' }]
})

// 加载用户信息
const loadInfo = async () => {
  if(!userId) return
  // 还是为了省事，从列表查自己 (实际建议写个 /api/users/me 接口)
  const res = await getUserList({ search: '', page: 1, size: 999 })
  const me = res.data.content.find(u => u.id == userId)
  if(me) {
    form.id = me.id
    form.username = me.username
    form.name = me.name
    form.role = me.role
  }
}

// 1. 保存基本信息 (只改名字)
const handleSaveInfo = async () => {
  try {
    // 复用之前的更新接口，因为密码没填，后端不会改密码
    await updateUser({
      id: form.id,
      name: form.name
      // 不传 password 字段
    })
    ElMessage.success('基本信息保存成功')
  } catch(e) {
    ElMessage.error('保存失败')
  }
}

// 2. 提交修改密码
const submitChangePwd = () => {
  if (!pwdFormRef.value) return

  // 先进行表单校验 (判断两次密码是否一致等)
  pwdFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await changePassword({
          userId: userId,
          oldPwd: pwdForm.oldPwd,
          newPwd: pwdForm.newPwd
        })
        ElMessage.success('密码修改成功，请重新登录')
        dialogVisible.value = false

        // 强制退出登录
        setTimeout(() => {
          localStorage.clear()
          router.push('/login')
        }, 1500)

      } catch (error) {
        ElMessage.error(error.response?.data?.message || '原密码错误或修改失败')
      }
    } else {
      return false
    }
  })
}

onMounted(() => {
  loadInfo()
})
</script>

<style scoped>
.card-header { font-weight: bold; }
</style>