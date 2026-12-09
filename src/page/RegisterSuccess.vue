<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api, ApiError, errorMessage } from '@/lib/api'
import type { Registrant } from '@/types'

const props = defineProps<{ id: string }>()

const registrant = ref<Registrant | null>(null)
const loading = ref(true)
const notFound = ref(false)
const error = ref('')

const details = computed(() => {
    const r = registrant.value
    return r
        ? [
              ['Category', r.category?.name],
              ['Donation', `$${r.donation_amount}`],
              ['Carnival credits', r.credit_balance],
              ['T-shirt size', r.tshirt_size],
          ]
        : []
})

onMounted(async () => {
    try {
        registrant.value = await api<Registrant>(`/registrants/${props.id}`)
    } catch (e) {
        if (e instanceof ApiError && e.status === 404) notFound.value = true
        else error.value = errorMessage(e)
    } finally {
        loading.value = false
    }
})
</script>

<template>
    <p v-if="loading" class="mx-auto max-w-3xl px-5 py-20 text-sm text-slate-500">Loading your registration...</p>

    <div v-else-if="notFound" class="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 class="text-2xl font-bold">Registration not found</h1>
        <p class="mt-2 text-slate-600">We could not find a registration with that reference.</p>
        <RouterLink to="/register" class="mt-6 inline-block rounded-lg bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800">
            Back to registration
        </RouterLink>
    </div>

    <p v-else-if="!registrant" role="alert" class="mx-auto max-w-3xl px-5 py-16 text-red-700">{{ error }}</p>

    <div v-else class="mx-auto max-w-3xl px-5 py-12">
        <p class="text-sm font-semibold uppercase tracking-widest text-emerald-600">You are registered</p>
        <h1 class="mt-3 text-3xl font-bold">Thank you, {{ registrant.name.split(' ')[0] }}!</h1>

        <div class="mt-8 rounded-xl border-2 border-red-700 bg-white p-6 text-center shadow-sm sm:p-8">
            <p class="text-sm font-medium text-slate-600">Your carnival code</p>
            <p class="mt-3 break-all font-mono text-5xl font-bold tracking-[0.2em] sm:text-6xl">{{ registrant.qr_code }}</p>
            <p class="mt-4 text-sm text-slate-500">Show this at any booth. Keep it safe, it is your wallet.</p>
        </div>

        <dl class="mt-8 grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2">
            <div v-for="[label, value] in details" :key="label" class="bg-white px-5 py-4">
                <dt class="text-xs font-medium uppercase tracking-wide text-slate-500">{{ label }}</dt>
                <dd class="mt-1 text-sm font-semibold">{{ value }}</dd>
            </div>
        </dl>

        <RouterLink to="/" class="mt-8 inline-block text-sm font-medium text-red-700 hover:underline">&larr; Back to home</RouterLink>
    </div>
</template>
