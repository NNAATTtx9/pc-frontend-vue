<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, ApiError } from '@/lib/api'
import { saveSession, type Role } from '@/lib/session'
import type { AdminSession, BoothSession } from '@/types'

// One login page for both roles; the router passes the role in.
const props = defineProps<{ role: Role }>()

const PAGES = {
    booth: { title: 'Booth staff sign in', hint: 'Look up participant wallets and redeem credits.', home: '/booth/scan' },
    admin: { title: 'Admin sign in', hint: 'View registrants and manage goodie collection.', home: '/admin/registrants' },
}

const route = useRoute()
const router = useRouter()
const username = ref('')
const password = ref('')
const error = ref('')
const submitting = ref(false)

async function submit() {
    error.value = ''
    submitting.value = true
    try {
        const session = await api<BoothSession | AdminSession>(`/${props.role}/login`, {
            method: 'POST',
            body: { username: username.value.trim(), password: password.value },
        })
        saveSession(props.role, session)
        const redirect = route.query.redirect
        router.push(typeof redirect === 'string' ? redirect : PAGES[props.role].home)
    } catch (e) {
        // Keep the username; only the password is cleared.
        error.value = e instanceof ApiError && e.status === 401 ? 'Invalid credentials' : 'Could not sign in. Please try again.'
        password.value = ''
    } finally {
        submitting.value = false
    }
}
</script>

<template>
    <div class="mx-auto max-w-md px-5 py-16">
        <h1 class="text-2xl font-bold">{{ PAGES[role].title }}</h1>
        <p class="mt-2 text-sm text-slate-600">{{ PAGES[role].hint }}</p>

        <form class="mt-8 space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm" @submit.prevent="submit">
            <div>
                <label for="username" class="block text-sm font-medium">Username</label>
                <input id="username" v-model="username" type="text" autocomplete="username" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>

            <div>
                <label for="password" class="block text-sm font-medium">Password</label>
                <input id="password" v-model="password" type="password" autocomplete="current-password" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>

            <p v-if="error" role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{{ error }}</p>

            <button type="submit" :disabled="submitting" class="w-full rounded-lg bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800 disabled:bg-slate-400">
                {{ submitting ? 'Signing in...' : 'Sign in' }}
            </button>
        </form>
    </div>
</template>
