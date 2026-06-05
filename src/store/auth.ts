import { create } from 'zustand'
import { MemberResponse } from '../types/api'

const REFRESH_COOKIE = 'refreshToken'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 14 // 14일

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return match ? decodeURIComponent(match[1]) : null
}

function setCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Strict`
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; max-age=0; path=/`
}

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: MemberResponse | null
  setTokens: (accessToken: string, refreshToken: string) => void
  setUser: (user: MemberResponse) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: getCookie(REFRESH_COOKIE),
  user: null,
  setTokens: (accessToken, refreshToken) => {
    setCookie(REFRESH_COOKIE, refreshToken)
    set({ accessToken, refreshToken })
  },
  setUser: (user) => set({ user }),
  clear: () => {
    deleteCookie(REFRESH_COOKIE)
    set({ accessToken: null, refreshToken: null, user: null })
  },
}))
