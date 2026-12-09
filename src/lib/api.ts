import router from '@/router'
import { clearSession, loadSession, type Role } from './session'

export class ApiError extends Error {
    status: number
    fields: Record<string, string[]>

    constructor(status: number, message: string, fields: Record<string, string[]> = {}) {
        super(message)
        this.status = status
        this.fields = fields
    }
}

interface Options {
    method?: 'GET' | 'POST' | 'PATCH'
    body?: unknown
    auth?: Role // Sends that role's token; a 401 signs the role out.
}

export async function api<T>(path: string, { method = 'GET', body, auth }: Options = {}): Promise<T> {
    const token = auth ? loadSession(auth)?.token : undefined

    const res = await fetch(`/pc-api/api${path}`, {
        method,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({}))

    if (res.status === 401 && auth) signOut(auth)
    if (!res.ok) throw new ApiError(res.status, data.error ?? data.message ?? 'Something went wrong.', data.errors)

    return data as T
}

export function signOut(role: Role) {
    clearSession(role)
    router.replace(`/${role}/login`)
}

export const errorMessage = (e: unknown) =>
    e instanceof ApiError ? e.message : 'Could not reach the server. Please try again.'
