import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Component, ReactNode, useEffect, useState } from 'react'
import { publicClient } from './api/client'
import { LoginPage } from './pages/LoginPage'
import { MaintenancePage } from './pages/MaintenancePage'
import { OAuthCallbackPage } from './pages/OAuthCallbackPage'
import { HomePage } from './pages/HomePage'
import { GameDetailPage } from './pages/GameDetailPage'
import { ChatPage } from './pages/ChatPage'
import { MyPage } from './pages/MyPage'
import { TicketPage } from './pages/TicketPage'
import { PaymentPage } from './pages/PaymentPage'
import { PaymentSuccessPage } from './pages/PaymentSuccessPage'
import { PaymentFailPage } from './pages/PaymentFailPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { LogoutPage } from './pages/LogoutPage'
import { useAuthStore } from './store/auth'
import { useNotificationStream } from './hooks/useNotifications'
import { C } from './styles/tokens'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { throwOnError: false, retry: 1 },
  },
})

// 앱 시작 시 refreshToken → accessToken 재발급 후 렌더
// accessToken 만료는 axios interceptor가 자동 갱신 (5분 주기 무관)
function TokenRestorer({ children }: { children: ReactNode }) {
  const { refreshToken, setTokens, clear } = useAuthStore()

  useEffect(() => {
    if (!refreshToken) return
    publicClient.post('/api/auth/token/refresh', { refreshToken })
      .then(({ data }) => setTokens(data.accessToken, data.refreshToken))
      .catch(() => clear())
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return <>{children}</>
}


function NotificationStreamProvider() {
  useNotificationStream()
  return null
}

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', background: C.dark, color: C.fg1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 16, color: C.fg2 }}>페이지를 불러올 수 없습니다.</div>
          <button onClick={() => { this.setState({ hasError: false }); window.location.href = '/' }} style={{ background: C.teal, color: C.deep, border: 'none', borderRadius: 9999, padding: '8px 20px', fontWeight: 700, cursor: 'pointer' }}>
            홈으로 돌아가기
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function SpaRedirectHandler() {
  const navigate = useNavigate()
  useEffect(() => {
    const redirect = sessionStorage.getItem('redirect')
    if (redirect && redirect !== '/') {
      sessionStorage.removeItem('redirect')
      navigate(redirect, { replace: true })
    }
  }, [navigate])
  return null
}

function MaintenanceGuard({ children }: { children: ReactNode }) {
  const [maintenance, setMaintenance] = useState(false)

  useEffect(() => {
    const handler = () => setMaintenance(true)
    window.addEventListener('app:maintenance', handler)
    return () => window.removeEventListener('app:maintenance', handler)
  }, [])

  if (maintenance) return <MaintenancePage />
  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <MaintenanceGuard>
        <TokenRestorer>
        <SpaRedirectHandler />
        <NotificationStreamProvider />
        <ErrorBoundary>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/logout" element={<LogoutPage />} />
            <Route path="/oauth2/callback" element={<OAuthCallbackPage />} />
            <Route path="/" element={<HomePage />} />
            <Route path="/games/:gameId" element={<GameDetailPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/mypage" element={<MyPage />} />
            <Route path="/tickets" element={<TicketPage />} />

            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/checkout/success" element={<PaymentSuccessPage />} />
            <Route path="/checkout/fail" element={<PaymentFailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ErrorBoundary>
        </TokenRestorer>
        </MaintenanceGuard>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
