<template>
  <div class="login-bg">
    <div class="login-container">
      <div class="login-left">
        <div class="welcome-text">
          <h1>欢迎来到</h1>
          <h2>智慧图书馆管理系统</h2>
          <p>探索知识的海洋，开启智慧之旅。</p>
        </div>
      </div>

      <div class="login-right">
        <el-card class="login-card" shadow="hover">
          <div class="card-header">
            <img src="https://element-plus.org/images/element-plus-logo.svg" alt="logo" class="logo-img">
            <span class="title-text">智慧图书馆</span>
          </div>

          <el-tabs v-model="activeTab" class="custom-tabs" stretch>
            <el-tab-pane label="用户登录" name="login">
              <el-form :model="loginForm" size="large" class="login-form">
                <el-form-item>
                  <el-input v-model="loginForm.username" placeholder="请输入用户名 / 账号">
                    <template #prefix>
                      <el-icon><User /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <el-form-item>
                  <el-input
                      v-model="loginForm.password"
                      type="password"
                      placeholder="请输入密码"
                      show-password
                      @keyup.enter="handleLogin"
                  >
                    <template #prefix>
                      <el-icon><Lock /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <el-button type="primary" class="submit-btn" :loading="loading" @click="handleLogin">
                  立即登录
                </el-button>
              </el-form>
            </el-tab-pane>

            <el-tab-pane label="注册新账号" name="register">
              <el-form :model="regForm" size="large" class="login-form" label-width="80px" label-position="left">
                <el-form-item label="账号">
                  <el-input v-model="regForm.username" placeholder="设置您的用户名" />
                </el-form-item>
                <el-form-item label="姓名">
                  <el-input v-model="regForm.name" placeholder="您的真实姓名" />
                </el-form-item>
                <el-form-item label="密码">
                  <el-input v-model="regForm.password" type="password" placeholder="设置登录密码" show-password />
                </el-form-item>
                <el-form-item label="确认密码">
                  <el-input v-model="regForm.confirmPassword" type="password" placeholder="再次输入密码" show-password />
                </el-form-item>
                <el-button type="success" class="submit-btn no-margin" :loading="loading" @click="handleRegister">
                  立即注册
                </el-button>
              </el-form>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { login, register } from '@/api/user'

const router = useRouter()
const activeTab = ref('login') // 默认显示登录Tab
const loading = ref(false)

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: ''
})

// 注册表单数据
const regForm = reactive({
  username: '',
  name: '',
  password: '',
  confirmPassword: ''
})

// --- 处理登录 ---
const handleLogin = async () => {
  if (!loginForm.username || !loginForm.password) {
    ElMessage.warning('请输入账号和密码')
    return
  }
  loading.value = true
  try {
    const res = await login(loginForm)
    // 这里 res.data 是后端返回的 User 对象
    ElMessage.success(`登录成功，欢迎您：${res.data.name}`)
    // TODO: 以后这里需要把用户信息保存到 Pinia 或 localStorage，用于区分角色
    localStorage.setItem('userId', res.data.id)
    localStorage.setItem('userRole', res.data.role)
    router.push('/home' )
  } catch (error) {
    console.error(error)
    // 显示后端返回的错误信息（如"密码错误"）
    ElMessage.error(error.response?.data || '登录失败')
  } finally {
    loading.value = false
  }
}

// --- 处理注册 ---
const handleRegister = async () => {
  // 前端简单校验
  if (!regForm.username || !regForm.password || !regForm.name) {
    ElMessage.warning('请填写完整注册信息')
    return
  }
  if (regForm.password !== regForm.confirmPassword) {
    ElMessage.error('两次输入的密码不一致')
    return
  }

  loading.value = true
  try {
    // 调用注册接口
    await register({
      username: regForm.username,
      password: regForm.password,
      name: regForm.name
    })
    ElMessage.success('注册成功，请登录')
    // 注册成功后，清空表单并切换到登录 Tab
    Object.keys(regForm).forEach(key => regForm[key] = '')
    activeTab.value = 'login'
  } catch (error) {
    // 显示后端返回的错误信息（如"用户名已存在"）
    ElMessage.error(error.response?.data || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* 整体背景容器 */
.login-bg {
  height: 100vh;
  width: 100vw;
  /* 使用一张好看的图书馆背景图 */
  background: url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?q=80&w=2000&auto=format&fit=crop') no-repeat center center fixed;
  background-size: cover;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 登录主容器 */
.login-container {
  display: flex;
  width: 900px;
  height: 550px;
  background: rgba(255, 255, 255, 0.85); /* 半透明白色背景 */
  backdrop-filter: blur(10px); /* 磨砂玻璃效果 */
  border-radius: 20px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  overflow: hidden;
}

/* 左侧区域 */
.login-left {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  padding: 40px;
}

.welcome-text h1 { font-size: 32px; margin-bottom: 10px; }
.welcome-text h2 { font-size: 24px; font-weight: 300; margin-bottom: 20px; }
.welcome-text p { font-size: 16px; opacity: 0.8; }

/* 右侧区域 */
.login-right {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px;
}

.login-card {
  width: 100%;
  border: none;
  background: transparent; /* 卡片背景透明，使用容器的背景 */
}

/* 卡片头部Logo */
.card-header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 30px;
}
.logo-img { width: 40px; margin-right: 10px; }
.title-text { font-size: 22px; font-weight: bold; color: #303133; }

/* 表单样式调整 */
.login-form {
  padding: 10px 20px;
}

.submit-btn {
  width: 100%;
  margin-top: 20px;
  font-weight: bold;
  letter-spacing: 2px;
  height: 45px;
}
.submit-btn.no-margin { margin-top: 10px; }

/* Tabs 样式微调 */
:deep(.custom-tabs .el-tabs__nav-wrap::after) {
  height: 1px;
  background-color: #e4e7ed;
}
:deep(.custom-tabs .el-tabs__item) {
  font-size: 16px;
}
</style>