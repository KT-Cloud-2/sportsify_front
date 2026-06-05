import { useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'

export function LogoutPage() {
  const { handleLogout } = useAuth()

  useEffect(() => {
    handleLogout()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}
