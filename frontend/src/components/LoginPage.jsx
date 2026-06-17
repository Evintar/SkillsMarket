import { useState } from 'react'
import { login } from '../api/chat'

export default function LoginPage({ onLogin }) {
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
        onLogin(res.data)
      } else {
        setError(res.errorMsg || '登录失败')
      }
    } catch (err) {
      setError('登录失败，请重试')
    }
    setLoading(false)
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">🤖</div>
        <h1 className="login-title">SkillsHub</h1>
        <p className="login-subtitle">AI 智能体服务平台</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <label>手机号</label>
            <input
              type="tel"
              placeholder="请输入手机号"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              maxLength={11}
            />
          </div>

          <div className="login-field">
            <label>密码</label>
            <input
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="login-error">{error}</div>}

          <button className="login-btn" type="submit" disabled={loading}>
            {loading ? '登录中...' : '登 录'}
          </button>
        </form>

        <div className="login-hint">
          💡 所有用户密码: 123456
        </div>
      </div>
    </div>
  )
}
