import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Layout from '../layout/Layout.vue'

// 引入业务页面
import BookManage from '../views/BookManage.vue'
import UserManage from '../views/UserManage.vue'
import BorrowManage from '../views/BorrowManage.vue'
import OverdueManage from '../views/OverdueManage.vue'
import MessageList from '../views/MessageList.vue'  // 消息页面
import UserProfile from '../views/UserProfile.vue'  // 个人信息页面

const routes = [
    {
        path: '/',
        redirect: '/login'
    },
    {
        path: '/login',
        name: 'Login',
        component: Login
    },
    {
        // 布局路由
        path: '/home',
        component: Layout,
        redirect: '/books',
        children: [
            {
                path: '/books',
                name: 'BookManage',
                component: BookManage
            },
            {
                path: '/users',
                name: 'UserManage',
                component: UserManage
            },
            {
                path: '/borrow',
                name: 'BorrowManage',
                component: BorrowManage
            },
            {
                path: '/overdue',
                name: 'OverdueManage',
                component: OverdueManage
            },
            {
                path: '/messages',
                name: 'MessageList',
                component: MessageList
            },
            {
                path: '/profile',
                name: 'UserProfile',
                component: UserProfile
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router