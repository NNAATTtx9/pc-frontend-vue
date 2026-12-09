<script setup lang="ts">
import AppNavigation from '@/components/AppNavigation.vue'
import AppFooter from '@/components/AppFooter.vue'
</script>

<template>
    <div class="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <AppNavigation />
        <main class="flex-1">
            <RouterView />
        </main>
        <AppFooter />
    </div>
</template>
