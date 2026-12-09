// Response shapes of the pc-api, in one place.

export interface EventInfo {
    name: string
    tagline: string
}

export interface Category {
    id: number
    name: string
    description: string | null
    price: number
    credits: number
}

export type WalletStatus = 'active' | 'exhausted'
export type GoodieStatus = 'pending' | 'collected'

export interface Registrant {
    id: number
    name: string
    qr_code: string
    donation_amount: number
    credit_balance: number
    tshirt_size: string
    registered_at: string
    category: Pick<Category, 'id' | 'name'> | null
}

export interface AdminRegistrant extends Registrant {
    email: string
    mobile: string
    wallet_status: WalletStatus
    goodie_status: GoodieStatus
}

export interface Paginated<T> {
    data: T[]
    meta: { page: number; per_page: number; total: number; last_page: number }
}

export interface ScanResult {
    registrant: { id: number; name: string }
    credit_balance: number
    wallet_status: WalletStatus
    has_redeemed_here: boolean
}

export interface RedeemResult {
    amount: number
    balance_before: number
    balance_after: number
    wallet_status: WalletStatus
}

export interface BoothSession {
    token: string
    booth: { id: number; username: string; booth_type: string }
}

export interface AdminSession {
    token: string
    admin: { id: number; username: string; role: string }
}
