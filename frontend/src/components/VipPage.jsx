import { useState, useEffect } from 'react'
import { checkVipStatus, fetchVipInfo, seckillDailyFreeVip } from '../api/chat'

export default function VipPage({ user }) {
  const [isVip, setIsVip] = useState(false)
  const [vipInfo, setVipInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [countdown, setCountdown] = useState('')

  useEffect(() => {
    checkVip()
    updateCountdown()
    const timer = setInterval(updateCountdown, 1000)
    return () => clearInterval(timer)
  }, [])

  const checkVip = async () => {
    try {
      const res = await checkVipStatus()
      if (res.success) {
        setIsVip(res.data)
        if (res.data) {
          const infoRes = await fetchVipInfo()
          if (infoRes.success) {
            setVipInfo(infoRes.data)
          }
        }
      }
    } catch (err) {
      console.error('检查 VIP 状态失败:', err)
    }
  }

  const updateCountdown = () => {
    const now = new Date()
    const target = new Date()
    target.setHours(10, 0, 0, 0)

    if (now.getHours() >= 10 && now.getHours() < 10 && now.getMinutes() <= 10) {
      // 在秒杀时间内
      const endTarget = new Date()
      endTarget.setHours(10, 10, 0, 0)
      const diff = endTarget - now
      const minutes = Math.floor(diff / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      setCountdown(`秒杀进行中！剩余 ${minutes}:${seconds.toString().padStart(2, '0')}`)
    } else if (now < target) {
      // 还没到秒杀时间
      const diff = target - now
      const hours = Math.floor(diff / 3600000)
      const minutes = Math.floor((diff % 3600000) / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      setCountdown(`距下次秒杀：${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`)
    } else {
      setCountdown('今日秒杀已结束')
    }
  }

  const handleSeckill = async () => {
    setLoading(true)
    setMessage('')
    try {
      const res = await seckillDailyFreeVip()
      if (res.success) {
        setMessage('🎉 恭喜！获得 7 天 VIP 会员')
        checkVip()
      } else {
        setMessage('❌ ' + (res.errorMsg || '抢购失败'))
      }
    } catch (err) {
      setMessage('❌ 网络错误，请重试')
    }
    setLoading(false)
  }

  return (
    <div className="vip-page">
      <div className="vip-header">
        <h1>👑 VIP 会员中心</h1>
        <p>解锁全部技能，AI 客服不限 Token</p>
      </div>

      {/* VIP 状态卡片 */}
      <div className={`vip-status-card ${isVip ? 'vip-active' : ''}`}>
        <div className="vip-status-icon">
          {isVip ? '👑' : '🔒'}
        </div>
        <div className="vip-status-info">
          <h2>{isVip ? 'VIP 会员' : '普通用户'}</h2>
          {isVip && vipInfo ? (
            <div className="vip-details">
              <p>会员等级：{vipInfo.vipLevel === 1 ? '普通会员' : '高级会员'}</p>
              <p>有效期至：{new Date(vipInfo.endTime).toLocaleDateString()}</p>
              <p>获取方式：{vipInfo.source === 'daily_free' ? '每日秒杀' : '购买'}</p>
            </div>
          ) : (
            <p>升级 VIP 可享受全部技能免费使用</p>
          )}
        </div>
      </div>

      {/* VIP 权益说明 */}
      <div className="vip-benefits">
        <h3>🎯 VIP 会员权益</h3>
        <ul>
          <li>✅ 全部 30+ 个 Skill 免费使用（普通用户只能用 3 个免费 Skill）</li>
          <li>✅ Skill Agent 对话不限制 Token（普通用户限制 1024）</li>
          <li>✅ 优先体验新 Skill</li>
          <li>✅ 专属客服支持</li>
        </ul>
      </div>

      {/* 每日秒杀区域 */}
      {!isVip && (
        <div className="vip-seckill">
          <h3>🔥 每日免费 VIP 秒杀</h3>
          <div className="seckill-info">
            <div className="seckill-time">
              <span className="label">秒杀时间：</span>
              <span className="value">每天 10:00 - 10:10</span>
            </div>
            <div className="seckill-count">
              <span className="label">每日名额：</span>
              <span className="value">100 个</span>
            </div>
            <div className="seckill-countdown">
              <span className="label">{countdown}</span>
            </div>
          </div>

          <button
            className="seckill-btn"
            onClick={handleSeckill}
            disabled={loading}
          >
            {loading ? '抢购中...' : '🎯 立即抢购免费 VIP'}
          </button>

          {message && (
            <div className={`seckill-message ${message.includes('恭喜') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}
        </div>
      )}

      {/* 权益对比 */}
      <div className="vip-comparison">
        <h3>📊 权益对比</h3>
        <table>
          <thead>
            <tr>
              <th>功能</th>
              <th>普通用户</th>
              <th>VIP 会员</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>免费 Skill</td>
              <td>3 个</td>
              <td>30+ 个</td>
            </tr>
            <tr>
              <td>付费 Skill</td>
              <td>需购买会员</td>
              <td>全部免费</td>
            </tr>
            <tr>
              <td>Skill Agent Token</td>
              <td>1024 限制</td>
              <td>无限制</td>
            </tr>
            <tr>
              <td>每日秒杀</td>
              <td>可参与</td>
              <td>-</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
