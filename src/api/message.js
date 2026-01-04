import axios from 'axios'
const API_URL = 'http://localhost:9090/api/messages'

// 获取我的消息
export function getMyMessages(userId) {
    return axios.get(API_URL, { params: { userId } })
}

// 发送消息 (用于管理员催还)
export function sendMessage(data) {
    return axios.post(API_URL, data)
}

// 👇👇👇 新增：删除消息
export function deleteMessage(id) {
    return axios.delete(`${API_URL}/${id}`)
}