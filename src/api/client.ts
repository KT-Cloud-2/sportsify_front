import axios from 'axios'
import { useAuthStore } from '../store/auth'

export const publicClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
})

export const client = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
})

client.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
})

let isRefreshing = false
let refreshQueue: Array<(token: string) => void> = []

const PUBLIC_PATHS = ['/', '/login', '/oauth2/callback', '/chat']

function redirectToLogin() {
    if (!PUBLIC_PATHS.includes(window.location.pathname)) {
        window.location.href = '/login'
    }
}

export async function doRefresh(): Promise<string> {
    const { refreshToken, setTokens, clear } = useAuthStore.getState()
    if (!refreshToken) {
        clear()
        redirectToLogin()
        throw new Error('no refresh token')
    }
    try {
        const { data } = await publicClient.post('/api/auth/token/refresh', { refreshToken })
        setTokens(data.accessToken, data.refreshToken)
        return data.accessToken as string
    } catch {
        clear()
        redirectToLogin()
        throw new Error('refresh failed')
    }
}

function handle503(status: number | undefined) {
    if (status === 503) {
        window.dispatchEvent(new Event('app:maintenance'))
    }
}

publicClient.interceptors.response.use(
    (res) => res,
    (error) => {
        handle503(error.response?.status)
        return Promise.reject(error)
    }
)

client.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config
        const status = error.response?.status

        handle503(status)

        if (status === 403) {
            return Promise.reject(new Error('접근 권한이 없습니다.'))
        }

        if (status !== 401 || original._retry) {
            if (error.response?.data?.message) {
                return Promise.reject(new Error(error.response.data.message))
            }
            return Promise.reject(error)
        }
        original._retry = true

        if (isRefreshing) {
            return new Promise((resolve) => {
                refreshQueue.push((token) => {
                    original.headers.Authorization = `Bearer ${token}`
                    resolve(client(original))
                })
            })
        }

        isRefreshing = true
        try {
            const newToken = await doRefresh()
            refreshQueue.forEach((cb) => cb(newToken))
            refreshQueue = []
            original.headers.Authorization = `Bearer ${newToken}`
            return client(original)
        } finally {
            isRefreshing = false
        }
    }
)

// 모듈 로드 시 단 한 번 시작 — unmount와 무관하게 항상 실행
const ACCESS_TOKEN_REFRESH_INTERVAL = 5 * 60 * 1000
setInterval(async () => {
    const { accessToken } = useAuthStore.getState()
    if (!accessToken || isRefreshing) return
    isRefreshing = true
    try {
        const newToken = await doRefresh()
        refreshQueue.forEach((cb) => cb(newToken))
        refreshQueue = []
    } finally {
        isRefreshing = false
    }
}, ACCESS_TOKEN_REFRESH_INTERVAL)
