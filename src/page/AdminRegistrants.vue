<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api, errorMessage, signOut } from '@/lib/api'
import type { AdminRegistrant, Paginated } from '@/types'

const PER_PAGE = 10

const rows = ref<AdminRegistrant[]>([])
const meta = ref({ page: 1, last_page: 1, total: 0 })
const search = ref('')
const error = ref('')
const loading = ref(true)

async function load(page = 1) {
    error.value = ''
    loading.value = true
    try {
        const query = new URLSearchParams({ page: String(page), perPage: String(PER_PAGE), search: search.value.trim() })
        const res = await api<Paginated<AdminRegistrant>>(`/admin/registrants?${query}`, { auth: 'admin' })
        rows.value = res.data
        meta.value = res.meta
    } catch (e) {
        error.value = errorMessage(e)
    } finally {
        loading.value = false
    }
}

async function toggleGoodie(r: AdminRegistrant) {
    error.value = ''
    try {
        const updated = await api<AdminRegistrant>(`/admin/registrants/${r.id}/goodie`, {
            method: 'PATCH',
            body: { goodie_status: r.goodie_status === 'collected' ? 'pending' : 'collected' },
            auth: 'admin',
        })
        r.goodie_status = updated.goodie_status
    } catch (e) {
        error.value = errorMessage(e)
    }
}

onMounted(() => load())
</script>

<template>
    <div class="mx-auto max-w-6xl px-5 py-10">
        <div class="flex items-center justify-between">
            <h1 class="text-2xl font-bold">Registrants ({{ meta.total }})</h1>
            <button type="button" class="text-sm font-medium text-red-700 hover:underline" @click="signOut('admin')">Sign out</button>
        </div>

        <form role="search" class="mt-6 flex gap-3" @submit.prevent="load(1)">
            <label for="search" class="sr-only">Search by name or email</label>
            <input id="search" v-model="search" type="search" placeholder="Search name or email" class="w-full rounded-lg border border-slate-300 px-3 py-2" />
            <button class="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700">Search</button>
        </form>

        <p v-if="error" role="alert" class="mt-4 text-sm text-red-700">{{ error }}</p>

        <div class="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white" :aria-busy="loading">
            <table class="w-full text-left text-sm">
                <thead class="bg-slate-100">
                    <tr>
                        <th v-for="h in ['Name', 'Email', 'Category', 'Code', 'Credits', 'Goodie']" :key="h" scope="col" class="p-3">{{ h }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="r in rows" :key="r.id" class="border-t border-slate-200">
                        <td class="p-3">{{ r.name }}</td>
                        <td class="p-3">{{ r.email }}</td>
                        <td class="p-3">{{ r.category?.name }}</td>
                        <td class="p-3 font-mono">{{ r.qr_code }}</td>
                        <td class="p-3">{{ r.credit_balance }} ({{ r.wallet_status }})</td>
                        <td class="p-3">
                            <button
                                type="button"
                                :aria-label="`Goodie ${r.goodie_status} for ${r.name}. Click to change.`"
                                class="rounded-full px-3 py-1 text-xs font-semibold"
                                :class="r.goodie_status === 'collected' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
                                @click="toggleGoodie(r)"
                            >
                                {{ r.goodie_status }}
                            </button>
                        </td>
                    </tr>
                    <tr v-if="!loading && rows.length === 0">
                        <td colspan="6" class="p-6 text-center text-slate-500">No registrants found.</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <nav aria-label="Pagination" class="mt-4 flex items-center justify-between text-sm">
            <button type="button" :disabled="loading || meta.page <= 1" class="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40" @click="load(meta.page - 1)">Previous</button>
            <span>Page {{ meta.page }} of {{ meta.last_page }}</span>
            <button type="button" :disabled="loading || meta.page >= meta.last_page" class="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40" @click="load(meta.page + 1)">Next</button>
        </nav>
    </div>
</template>
