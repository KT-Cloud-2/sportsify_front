import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { loadTossPayments } from '@tosspayments/payment-sdk'
import { NavBar } from '../components/NavBar'
import { Btn } from '../components/Btn'
import { useCreatePayment } from '../hooks/usePayments'
import { ReservationSeatsResponseDto } from '../types/api'
import { useAuthStore } from '../store/auth'
import { C } from '../styles/tokens'

const TOSS_CLIENT_KEY = 'test_ck_DnyRpQWGrN6YKg5K0xAlrKwv1M9E'

function SeatSummaryCard({ reservation }: { reservation: ReservationSeatsResponseDto }) {
  const total = reservation.seats.reduce((s, seat) => s + seat.price, 0)
  const expiresAt = new Date(reservation.expiresAt)
  const remaining = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000))
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0')
  const ss = String(remaining % 60).padStart(2, '0')

  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 24, marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: C.fg3 }}>선택한 좌석</span>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: `${C.warning}18`, border: `1px solid ${C.warning}44`,
          borderRadius: 8, padding: '4px 10px',
        }}>
          <span style={{ fontSize: 11, color: C.warning }}>⏱</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: C.warning, fontVariantNumeric: 'tabular-nums' }}>
            {mm}:{ss}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
        {reservation.seats.map((seat) => (
          <div key={seat.seatId} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: C.elevated, borderRadius: 10, padding: '12px 14px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: `linear-gradient(135deg, ${C.teal}, ${C.deep})`,
              }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: C.fg1 }}>{seat.seatGrade}</span>
              <span style={{ fontSize: 12, color: C.fg3 }}>{seat.seatSection}</span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, color: C.teal }}>{seat.price.toLocaleString()}원</span>
          </div>
        ))}
      </div>

      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderTop: `1px solid ${C.border}`, paddingTop: 16,
      }}>
        <span style={{ fontSize: 13, color: C.fg3 }}>총 결제금액</span>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: C.teal }}>{total.toLocaleString()}원</div>
          <div style={{ fontSize: 11, color: C.fg4 }}>VAT 포함</div>
        </div>
      </div>
    </div>
  )
}

function PaymentMethodCard() {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20, marginBottom: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: C.fg3, marginBottom: 14 }}>결제 수단</div>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: C.elevated, border: `1.5px solid ${C.teal}44`,
        borderRadius: 12, padding: '14px 16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src="/toss.svg" alt="toss" style={{ width: 32, height: 32, borderRadius: 8 }} />
          <div>
            <div style={{ fontSize: 14, color: C.fg1, fontWeight: 700 }}>토스페이먼츠</div>
            <div style={{ fontSize: 11, color: C.fg4, marginTop: 2 }}>카드 · 간편결제 지원</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            fontSize: 10, color: '#f59e0b', background: '#f59e0b18',
            border: '1px solid #f59e0b44', borderRadius: 4, padding: '2px 7px', fontWeight: 700,
          }}>TEST</span>
          <div style={{
            width: 18, height: 18, borderRadius: '50%',
            background: `linear-gradient(135deg, ${C.teal}, ${C.deep})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ color: '#fff', fontSize: 11, fontWeight: 800 }}>✓</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function NoticeCard() {
  const items = [
    '결제 버튼을 누르면 토스페이먼츠 결제창이 열립니다.',
    '예매 완료 후 취소는 마이페이지 → 내 티켓에서 가능합니다.',
    '좌석 임시 예약은 만료 시 자동 해제됩니다.',
  ]
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: '16px 18px', marginBottom: 20 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.fg4, marginBottom: 10 }}>안내사항</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {items.map((text, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <span style={{ color: C.teal, fontSize: 11, marginTop: 1, flexShrink: 0 }}>•</span>
            <span style={{ fontSize: 12, color: C.fg3, lineHeight: 1.6 }}>{text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PaymentPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const reservation = location.state as ReservationSeatsResponseDto | undefined
  const accessToken = useAuthStore((s) => s.accessToken)

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { mutate: createPayment } = useCreatePayment()

  useEffect(() => {
    if (!reservation) navigate('/', { replace: true })
  }, [reservation, navigate])

  if (!reservation) return null

  const total = reservation.seats.reduce((s, seat) => s + seat.price, 0)
  const seatInfo = reservation.seats.map((s) => `${s.seatGrade} ${s.seatSection}`).join(', ')

  const handlePay = () => {
    if (!accessToken) { navigate('/login', { replace: true }); return }
    setIsLoading(true)
    setError(null)

    const idempotencyKey = `idem-${reservation.orderId}-${Date.now()}`

    createPayment(
      {
        orderId: reservation.orderId,
        matchId: reservation.gameId,
        seatId: reservation.seats[0].seatId,
        amount: total,
        paymentMethod: 'CARD',
        idempotencyKey,
      },
      {
        onSuccess: async (paymentOrder) => {
          try {
            const tossPayments = await loadTossPayments(TOSS_CLIENT_KEY)
            await tossPayments.requestPayment('카드', {
              amount: total,
              orderId: paymentOrder.tossOrderId,
              orderName: `스포츠 경기 예매 — ${seatInfo}`,
              customerName: '스포티파이 회원',
              successUrl: `${window.location.origin}/checkout/success`,
              failUrl: `${window.location.origin}/checkout/fail`,
            })
          } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : '결제가 취소되었습니다.'
            setError(msg)
            setIsLoading(false)
          }
        },
        onError: (err: unknown) => {
          const msg = err instanceof Error ? err.message : '결제 주문 생성에 실패했습니다.'
          setError(msg)
          setIsLoading(false)
        },
      }
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: C.dark, color: C.fg1 }}>
      <NavBar />
      <div style={{ maxWidth: 520, margin: '0 auto', padding: '32px 24px' }}>
        <button
          onClick={() => navigate(-1 as never)}
          style={{ background: 'none', border: 'none', color: C.fg3, cursor: 'pointer', fontSize: 14, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 4 }}
        >
          ← 뒤로
        </button>

        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>결제하기</h1>
          <p style={{ fontSize: 13, color: C.fg4, margin: 0 }}>선택한 좌석을 확인하고 결제를 완료하세요</p>
        </div>

        <SeatSummaryCard reservation={reservation} />
        <PaymentMethodCard />
        <NoticeCard />

        {error && (
          <div style={{
            background: `${C.error}18`, border: `1px solid ${C.error}44`,
            borderRadius: 12, padding: '12px 16px', marginBottom: 16,
            fontSize: 13, color: C.error, display: 'flex', gap: 8, alignItems: 'center',
          }}>
            <span>⚠</span>
            <span>{error}</span>
          </div>
        )}

        <Btn size="lg" style={{ width: '100%', position: 'relative' }} onClick={handlePay} disabled={isLoading}>
          {isLoading
            ? '결제창 여는 중...'
            : (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <img src="/toss.svg" alt="" style={{ width: 20, height: 20, borderRadius: 5 }} />
                {total.toLocaleString()}원 결제하기
              </span>
            )
          }
        </Btn>
        <div style={{ textAlign: 'center', fontSize: 11, color: C.fg4, marginTop: 12 }}>
          토스페이먼츠 보안 결제 · SSL 암호화
        </div>
      </div>
    </div>
  )
}
