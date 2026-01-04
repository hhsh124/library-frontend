import axios from 'axios'

// 基础 API 地址
const API_URL = 'http://localhost:9090/api'
const USER_API = `${API_URL}/users`

// 登录 (AuthController)
export function login(data) {
    return axios.post(`${API_URL}/login`, data)
}

// 注册 (AuthController)
export function register(data) {
    return axios.post(`${API_URL}/register`, data)
}

// --- 用户管理相关 (UserController) ---

// 1. 获取列表
export function getUserList(params) {
    return axios.get(USER_API, { params })
}

// 2. 新增用户
export function addUser(data) {
    return axios.post(USER_API, data)
}

// 3. 修改用户
export function updateUser(data) {
    return axios.put(USER_API, data)
}

// 4. 删除用户
export function deleteUser(id) {
    return axios.delete(`${USER_API}/${id}`)
}

// 5. 管理员重置密码
export function resetPassword(id) {
    return axios.post(`${USER_API}/${id}/reset-password`)
}

// 6. 个人修改密码 (验证旧密码)
export function changePassword(data) {
    return axios.post(`${USER_API}/change-password`, data)
}