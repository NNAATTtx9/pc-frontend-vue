import { createRouter, createWebHistory } from 'vue-router'
import { loadSession, type Role } from '@/lib/session'

declare module 'vue-router' {
    interface RouteMeta {
        auth?: Role // Route needs this role to be signed in.
    }
}

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        { path: '/', component: () => import('@/page/HomePage.vue') },
        { path: '/register', component: () => import('@/page/RegisterPage.vue') },
        { path: '/register/success/:id', component: () => import('@/page/RegisterSuccess.vue'), props: true },
        { path: '/booth/login', component: () => import('@/page/StaffLogin.vue'), props: { role: 'booth' } },
        { path: '/booth/scan', component: () => import('@/page/BoothScan.vue'), meta: { auth: 'booth' } },
        { path: '/admin/login', component: () => import('@/page/StaffLogin.vue'), props: { role: 'admin' } },
        { path: '/admin/registrants', component: () => import('@/page/AdminRegistrants.vue'), meta: { auth: 'admin' } },
        { path: '/:pathMatch(.*)*', component: () => import('@/page/NotFound.vue') },
    ],
})

// Protected pages redirect to their login before they render, so nothing flashes.
router.beforeEach((to) => {
    const role = to.meta.auth
    if (role && !loadSession(role)) return { path: `/${role}/login`, query: { redirect: to.fullPath } }
})

export default router
