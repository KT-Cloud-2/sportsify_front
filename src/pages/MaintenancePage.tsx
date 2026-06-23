import { C } from '../styles/tokens'

export function MaintenancePage() {
  return (
    <div style={{
      minHeight: '100vh', background: C.dark,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        borderRadius: 20, padding: 48, width: 360, textAlign: 'center',
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 16,
          background: `linear-gradient(135deg, ${C.teal}, ${C.deep})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 800, color: '#fff', fontSize: 24, margin: '0 auto 20px',
        }}>S</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: C.fg1, marginBottom: 8 }}>
          서비스 점검 중
        </div>
        <div style={{ fontSize: 14, color: C.fg3, lineHeight: 1.6 }}>
          서버 점검 중입니다.<br />
          잠시 후 다시 시도해주세요.
        </div>
      </div>
    </div>
  )
}
