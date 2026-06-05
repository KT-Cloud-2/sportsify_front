import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import { logout as logoutApi } from '../api/auth'

export function LogoutPage() {
  const { refreshToken, clear } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (refreshToken) logoutApi(refreshToken).catch(() => {})
    clear()
    navigate('/', { replace: true })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}
