const boxStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '10px',
  padding: '40px 20px',
  textAlign: 'center',
  color: '#858894'
}

export function LoadingState({ text = 'Loading...' }) {
  return (
    <div style={boxStyle}>
      <span>{text}</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div style={boxStyle}>
      <span style={{ color: '#ff6b6b' }}>{message || 'Something went wrong.'}</span>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          style={{
            padding: '8px 18px',
            border: 'none',
            borderRadius: '8px',
            background: '#ff650d',
            color: '#fff',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Try again
        </button>
      )}
    </div>
  )
}
