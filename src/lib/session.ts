import type { AdminSession, BoothSession } from '@/types'

interface Sessions {
    booth: BoothSession
    admin: AdminSession
}

export type Role = keyof Sessions

const key = (role: Role) => `pc_${role}_session`

export function loadSession<R extends Role>(role: R): Sessions[R] | null {
    try {
        return JSON.parse(localStorage.getItem(key(role)) ?? 'null')
    } catch {
        return null // Corrupt storage counts as signed out.
    }
}

export function saveSession<R extends Role>(role: R, session: Sessions[R]) {
    localStorage.setItem(key(role), JSON.stringify(session))
}

export function clearSession(role: Role) {
    localStorage.removeItem(key(role))
}
