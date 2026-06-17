import { useState } from 'react'
import { login, saveToken } from '../api/chat'

export default function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!phone || phone.length !== 11) {
      setError('请输入正确的手机号')
      return
    }

    if (!password) {
      setError('请输入密码')
      return
    }

    setLoading(true)
    try {
      const res = await login({ phone, password })
      if (res.success && res.data) {
        // 保存 token 到 localStorage
        saveToken(res.data)
        onLoginSuccess(res.data)
        setPhone('')
        setPassword('')
        onClose()
      } else {
        setError(res.errorMsg || '登录失败')
      }
    } catch (err) {
      setError('登录失败，请重试')
    }
    setLoading(false)
  }

  const handleClose = () => {
    setPhone('')
    setPassword('')
    setError('')
    onClose()
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        <button className="modal-close" onClick={handleClose}>×</button>

        <div className="modal-header">
          <div className="modal-logo">⚡</div>
          <h2>SkillsHub</h2>
          <p>AI 智能体服务平台</p>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="modal-field">
            <label>手机号</label>
            <input
              type="tel"
              placeholder="请输入手机号"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              maxLength={11}
            />
          </div>

          <div className="modal-field">
            <label>密码</label>
            <input
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="modal-error">{error}</div>}

          <button className="modal-btn" type="submit" disabled={loading}>
            {loading ? '登录中...' : '登 录'}
          </button>
        </form>

        <div className="modal-hint">
          💡 所有用户密码: 123456
        </div>
      </div>
    </div>
  )
}
