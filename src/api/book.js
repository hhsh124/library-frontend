import axios from 'axios'

const API_URL = 'http://localhost:9090/api/books'

// 1. 获取图书列表
export function getBookList(params) {
    return axios.get(API_URL, { params })
}

// 2. 新增或修改图书 (保存)
export function saveBook(data) {
    return axios.post(API_URL, data)
}

// 3. 删除图书
export function deleteBook(id) {
    return axios.delete(`${API_URL}/${id}`)
}

// 4. 获取单本图书详情 (可选，如果列表数据不够全时用)
export function getBookById(id) {
    return axios.get(`${API_URL}/${id}`)
}