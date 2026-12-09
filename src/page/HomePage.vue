<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api, errorMessage } from '@/lib/api'
import type { Category, EventInfo } from '@/types'

const base = import.meta.env.BASE_URL
const event = ref<EventInfo | null>(null)
const categories = ref<Category[]>([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
    try {
        ;[event.value, categories.value] = await Promise.all([api<EventInfo>('/event'), api<Category[]>('/categories')])
    } catch (e) {
        error.value = errorMessage(e)
    } finally {
        loading.value = false
    }
})
</script>

<template>
    <section class="relative bg-slate-900 text-white">
        <img :src="`${base}banner.png`" alt="" class="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div class="relative mx-auto max-w-6xl px-5 py-20">
            <h1 class="text-4xl font-bold">{{ event?.name ?? "President's Challenge 2027" }}</h1>
            <p class="mt-3 text-lg">{{ event?.tagline }}</p>
            <RouterLink to="/register" class="mt-8 inline-block rounded-lg bg-red-700 px-6 py-3 font-semibold hover:bg-red-800">
                Register now
            </RouterLink>
        </div>
    </section>

    <section class="mx-auto max-w-6xl px-5 py-12">
        <h2 class="text-2xl font-bold">Choose your category</h2>

        <p v-if="loading" class="mt-6 text-slate-500">Loading...</p>
        <p v-else-if="error" role="alert" class="mt-6 text-red-700">{{ error }}</p>

        <div v-else class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <article v-for="c in categories" :key="c.id" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 class="font-semibold">{{ c.name }}</h3>
                <p class="mt-2 text-sm text-slate-600">{{ c.description }}</p>
                <p class="mt-4 text-2xl font-bold">${{ c.price }}</p>
                <p class="text-xs text-slate-500">{{ c.credits }} carnival credits</p>
            </article>
        </div>
    </section>
</template>
