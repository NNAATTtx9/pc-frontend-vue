<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, ApiError, errorMessage } from '@/lib/api'
import type { Category } from '@/types'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

const router = useRouter()
const categories = ref<Category[]>([])
const loadError = ref('')
const loading = ref(true)

const form = reactive({ category_id: '', name: '', email: '', mobile: '', tshirt_size: '', donation_amount: '', pdpa_consent: false })
const errors = ref<Record<string, string>>({})
const submitError = ref('')
const submitting = ref(false)

const selected = computed(() => categories.value.find((c) => String(c.id) === form.category_id))

onMounted(async () => {
    try {
        categories.value = await api<Category[]>('/categories')
    } catch (e) {
        loadError.value = errorMessage(e)
    } finally {
        loading.value = false
    }
})

function validate() {
    const found: Record<string, string> = {}
    const name = form.name.trim()
    const mobile = form.mobile.trim().length
    const amount = Number(form.donation_amount)

    if (!selected.value) found.category_id = 'Choose a category.'
    if (name.length < 2 || name.length > 100) found.name = 'Enter your full name (2 to 100 characters).'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = 'Enter a valid email address.'
    if (mobile < 8 || mobile > 20) found.mobile = 'Enter a mobile number of 8 to 20 characters.'
    if (!form.tshirt_size) found.tshirt_size = 'Choose a t-shirt size.'
    if (!Number.isInteger(amount) || amount < 1) found.donation_amount = 'Enter a whole dollar amount.'
    else if (selected.value && amount < selected.value.price)
        found.donation_amount = `The minimum for ${selected.value.name} is $${selected.value.price}.`
    if (!form.pdpa_consent) found.pdpa_consent = 'You must accept the PDPA consent statement.'

    return found
}

async function submit() {
    submitError.value = ''
    errors.value = validate()
    if (Object.keys(errors.value).length) return

    submitting.value = true
    try {
        const { id } = await api<{ id: number }>('/register', {
            method: 'POST',
            body: {
                ...form,
                category_id: Number(form.category_id),
                name: form.name.trim(),
                email: form.email.trim(),
                mobile: form.mobile.trim(),
                donation_amount: Number(form.donation_amount),
            },
        })
        router.push(`/register/success/${id}`)
    } catch (e) {
        // A 422 carries per-field messages; show each one on its field.
        if (e instanceof ApiError) errors.value = Object.fromEntries(Object.entries(e.fields).map(([k, v]) => [k, v[0] ?? '']))
        submitError.value = errorMessage(e)
    } finally {
        submitting.value = false
    }
}

// Shared attributes for every input: error styling plus screen-reader links to the message.
const field = (name: string) => ({
    id: name,
    'aria-invalid': !!errors.value[name],
    'aria-describedby': errors.value[name] ? `${name}-error` : undefined,
    class: [
        'mt-1 w-full rounded-lg border px-3 py-2 text-sm',
        errors.value[name] ? 'border-red-400 bg-red-50' : 'border-slate-300 bg-white',
    ],
    onInput: () => delete errors.value[name],
})
</script>

<template>
    <div class="mx-auto max-w-3xl px-5 py-12">
        <h1 class="text-3xl font-bold">Register</h1>
        <p class="mt-2 text-slate-600">Pick a category, tell us who you are, and choose how much to give.</p>

        <p v-if="loading" class="mt-8 text-slate-500">Loading categories...</p>
        <p v-else-if="loadError" role="alert" class="mt-8 text-red-700">{{ loadError }}</p>

        <form v-else novalidate class="mt-8 space-y-6" @submit.prevent="submit">
            <div class="rounded-xl border border-slate-200 bg-white p-5">
                <label for="category_id" class="block text-sm font-medium">Category</label>
                <select v-model="form.category_id" v-bind="field('category_id')" @change="delete errors.donation_amount">
                    <option value="">Select a category...</option>
                    <option v-for="c in categories" :key="c.id" :value="String(c.id)">{{ c.name }} - ${{ c.price }}</option>
                </select>
                <p v-if="errors.category_id" id="category_id-error" class="mt-1 text-sm text-red-700">{{ errors.category_id }}</p>
                <p v-if="selected?.description" class="mt-2 text-sm text-slate-500">{{ selected.description }}</p>
            </div>

            <div class="grid gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
                <div class="sm:col-span-2">
                    <label for="name" class="block text-sm font-medium">Full name</label>
                    <input v-model="form.name" v-bind="field('name')" type="text" autocomplete="name" />
                    <p v-if="errors.name" id="name-error" class="mt-1 text-sm text-red-700">{{ errors.name }}</p>
                </div>

                <div>
                    <label for="email" class="block text-sm font-medium">Email</label>
                    <input v-model="form.email" v-bind="field('email')" type="email" autocomplete="email" />
                    <p v-if="errors.email" id="email-error" class="mt-1 text-sm text-red-700">{{ errors.email }}</p>
                </div>

                <div>
                    <label for="mobile" class="block text-sm font-medium">Mobile</label>
                    <input v-model="form.mobile" v-bind="field('mobile')" type="tel" autocomplete="tel" />
                    <p v-if="errors.mobile" id="mobile-error" class="mt-1 text-sm text-red-700">{{ errors.mobile }}</p>
                </div>

                <div>
                    <label for="tshirt_size" class="block text-sm font-medium">T-shirt size</label>
                    <select v-model="form.tshirt_size" v-bind="field('tshirt_size')" @change="delete errors.tshirt_size">
                        <option value="">Select...</option>
                        <option v-for="s in SIZES" :key="s" :value="s">{{ s }}</option>
                    </select>
                    <p v-if="errors.tshirt_size" id="tshirt_size-error" class="mt-1 text-sm text-red-700">{{ errors.tshirt_size }}</p>
                </div>

                <div>
                    <label for="donation_amount" class="block text-sm font-medium">Donation (SGD)</label>
                    <input v-model="form.donation_amount" v-bind="field('donation_amount')" type="number" min="1" step="1" />
                    <p class="mt-1 text-xs text-slate-500">
                        {{ selected ? `Minimum $${selected.price} for ${selected.name}.` : 'Choose a category to see the minimum.' }}
                    </p>
                    <p v-if="errors.donation_amount" id="donation_amount-error" class="mt-1 text-sm text-red-700">{{ errors.donation_amount }}</p>
                </div>
            </div>

            <div class="rounded-xl border border-slate-200 bg-white p-5">
                <div class="flex items-start gap-3">
                    <input id="pdpa_consent" v-model="form.pdpa_consent" type="checkbox" class="mt-1 h-4 w-4" @change="delete errors.pdpa_consent" />
                    <label for="pdpa_consent" class="text-sm text-slate-700">
                        I consent to President's Challenge collecting and using my personal data for this event, in line with the PDPA.
                    </label>
                </div>
                <p v-if="errors.pdpa_consent" class="mt-1 text-sm text-red-700">{{ errors.pdpa_consent }}</p>
            </div>

            <p v-if="submitError" role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{{ submitError }}</p>

            <button type="submit" :disabled="submitting" class="rounded-lg bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800 disabled:bg-slate-400">
                {{ submitting ? 'Registering...' : 'Complete registration' }}
            </button>
        </form>
    </div>
</template>
