import { Link } from 'react-router-dom'
import { ApiError } from '../api/client'

export function ApiErrorBanner({ error }: { error: unknown }) {
  const isAuth = error instanceof ApiError && error.status === 401
  const message =
    error instanceof Error ? error.message : 'Something went wrong.'

  return (
    <div
      style={{
        padding: '16px 20px',
        borderRadius: '12px',
        background: isAuth ? '#eef2ff' : '#fef2f2',
        border: `1px solid ${isAuth ? '#c7d2fe' : '#fecaca'}`,
        color: isAuth ? '#312e81' : '#991b1b',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
        flexWrap: 'wrap',
      }}
    >
      <span>{message}</span>
      {isAuth && (
        <Link
          to="/login"
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            background: '#4f46e5',
            color: '#fff',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          Sign In
        </Link>
      )}
    </div>
  )
}
