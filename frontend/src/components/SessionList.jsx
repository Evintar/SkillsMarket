export default function SessionList({ sessions, current, onSelect }) {
  if (!sessions || sessions.length === 0) {
    return (
      <div className="session-list">
        <div style={{ padding: '20px', textAlign: 'center', color: '#666', fontSize: '13px' }}>
          暂无对话记录
        </div>
      </div>
    )
  }

  return (
    <div className="session-list">
      {sessions.map(s => (
        <div
          key={s.id}
          className={`session-item ${current && current.id === s.id ? 'active' : ''}`}
          onClick={() => onSelect(s)}
        >
          {s.title || `对话 #${s.id}`}
        </div>
      ))}
    </div>
  )
}
