<script setup lang="ts">
const base = import.meta.env.BASE_URL

const links = [
    { to: '/', label: 'Home' },
    { to: '/register', label: 'Register' },
    { to: '/booth/login', label: 'Booth Staff' },
]
</script>

<template>
    <header class="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <nav aria-label="Main" class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
            <RouterLink to="/" class="flex items-center gap-3">
                <img :src="`${base}pc_logo.png`" alt="" class="h-9 w-auto" />
                <span class="text-sm font-semibold sm:text-base">President's Challenge</span>
            </RouterLink>

            <ul class="flex items-center gap-1 text-sm font-medium">
                <li v-for="link in links" :key="link.to">
                    <RouterLink :to="link.to" class="rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100" active-class="bg-red-50 !text-red-700">
                        {{ link.label }}
                    </RouterLink>
                </li>
            </ul>
        </nav>
    </header>
</template>
