import axios from 'axios'

const API_URL = 'http://localhost:9090/api/borrow'

/**
 * 1. 借阅图书
 * 参数: { userId: 1, bookId: 2 }
 */
export function borrowBook(data) {
    return axios.post(API_URL, data)
}

/**
 * 2. 归还图书
 */
export function returnBook(recordId) {
    return axios.post(`${API_URL}/return/${recordId}`)
}

/**
 * 3. 获取某人的借阅记录
 * (用于“我的借阅”页面，也用于管理员弹窗)
 */
export function getMyBorrowRecords(userId) {
    return axios.get(`${API_URL}/my`, {
        params: { userId }
    })
}

/**
 * 4. 获取所有逾期记录 (管理员专用)
 */
export function getOverdueRecords() {
    return axios.get(`${API_URL}/overdue`)
}

/**
 * 5. 续借图书 (新增)
 * 参数: { recordId: 10, days: 5 }
 */
export function renewBook(data) {
    return axios.post(`${API_URL}/renew`, data)
}