<script setup lang="ts">
const base = import.meta.env.BASE_URL
</script>

<template>
    <footer class="mt-20 border-t border-slate-200 bg-white">
        <div class="mx-auto flex max-w-6xl flex-col items-start gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex items-center gap-3">
                <img :src="`${base}ite_cw_logo.jpg`" alt="" class="h-8 w-auto rounded" />
                <p class="text-sm text-slate-500">President's Challenge 2027 &middot; WorldSkills training project</p>
            </div>
            <p class="text-xs text-slate-400">Not a real fundraising site. Built for skills training.</p>
        </div>
    </footer>
</template>
