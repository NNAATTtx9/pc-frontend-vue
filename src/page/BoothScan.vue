<script setup lang="ts">
import { computed, ref } from 'vue'
import { api, errorMessage, signOut } from '@/lib/api'
import { loadSession } from '@/lib/session'
import type { RedeemResult, ScanResult } from '@/types'

const COST = 10

const booth = loadSession('booth')?.booth // The router guard guarantees a session here.
const code = ref('')
const scannedCode = ref('') // Redeem uses the code that was looked up, even if the input changed since.
const result = ref<ScanResult | null>(null)
const notice = ref<{ ok: boolean; text: string } | null>(null)
const busy = ref(false)

const canRedeem = computed(
    () => !!result.value && !result.value.has_redeemed_here && result.value.wallet_status === 'active' && result.value.credit_balance >= COST,
)

async function run(task: () => Promise<void>) {
    notice.value = null
    busy.value = true
    try {
        await task()
    } catch (e) {
        notice.value = { ok: false, text: errorMessage(e) }
    } finally {
        busy.value = false
    }
}

const scan = () =>
    run(async () => {
        result.value = null
        scannedCode.value = code.value.trim().toUpperCase()
        result.value = await api<ScanResult>('/booth/scan', { method: 'POST', body: { qr_code: scannedCode.value }, auth: 'booth' })
    })

const redeem = () =>
    run(async () => {
        const r = await api<RedeemResult>('/booth/redeem', { method: 'POST', body: { qr_code: scannedCode.value }, auth: 'booth' })
        result.value = { ...result.value!, credit_balance: r.balance_after, wallet_status: r.wallet_status, has_redeemed_here: true }
        notice.value = { ok: true, text: `Redeemed ${r.amount} credits. New balance: ${r.balance_after}.` }
    })
</script>

<template>
    <div class="mx-auto max-w-xl px-5 py-12">
        <div class="flex items-center justify-between gap-4">
            <div>
                <h1 class="text-2xl font-bold">Scan a wallet</h1>
                <p class="mt-1 text-sm text-slate-600">
                    Signed in as <strong>{{ booth?.username }}</strong> ({{ booth?.booth_type }} booth)
                </p>
            </div>
            <button type="button" class="text-sm font-medium text-red-700 hover:underline" @click="signOut('booth')">Sign out</button>
        </div>

        <form class="mt-8 flex gap-3" @submit.prevent="scan">
            <label for="code" class="sr-only">Carnival code</label>
            <input id="code" v-model="code" required autocomplete="off" placeholder="Carnival code" class="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase" />
            <button :disabled="busy" class="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:bg-slate-400">Look up</button>
        </form>

        <p
            v-if="notice"
            :role="notice.ok ? 'status' : 'alert'"
            class="mt-5 rounded-lg border px-4 py-3 text-sm"
            :class="notice.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'"
        >
            {{ notice.text }}
        </p>

        <div v-if="result" class="mt-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p class="text-xl font-bold">{{ result.registrant.name }}</p>
            <p class="mt-2">
                Balance: <strong>{{ result.credit_balance }}</strong> &middot; Wallet: {{ result.wallet_status }}
            </p>
            <p v-if="result.has_redeemed_here" class="mt-2 text-sm font-medium text-amber-700">Already redeemed at this booth.</p>

            <button type="button" :disabled="!canRedeem || busy" class="mt-5 rounded-lg bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-slate-400" @click="redeem">
                Redeem {{ COST }} credits
            </button>
        </div>
    </div>
</template>
