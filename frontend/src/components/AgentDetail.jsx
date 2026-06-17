import { useState, useEffect } from 'react'
import { fetchAgentDetail, fetchCreditPacks, seckillCreditPack, fetchSkillReviews, submitReview, likeReview, isFollowing, followUser, unfollowUser } from '../api/chat'

export default function AgentDetail({ agentId, onBack, user }) {
  const [agent, setAgent] = useState(null)
  const [creditPacks, setCreditPacks] = useState([])
  const [reviews, setReviews] = useState([])
  const [following, setFollowing] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', content: '' })
  const [submitting, setSubmitting] = useState(false)
  const [seckilling, setSeckilling] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [agentId])

  const loadData = async () => {
    setLoading(true)
    try {
      const [agentRes, packRes, reviewRes] = await Promise.all([
        fetchAgentDetail(agentId),
        fetchCreditPacks(agentId),
        fetchSkillReviews(agentId)
      ])
      if (agentRes.success) setAgent(agentRes.data)
      if (packRes.success) setCreditPacks(packRes.data || [])
      if (reviewRes.success) setReviews(reviewRes.data || [])

      if (user?.id) {
        try {
          const followRes = await isFollowing(user.id)
          if (followRes.success) setFollowing(followRes.data)
        } catch {}
      }
    } catch (err) {
      console.error('加载详情失败:', err)
    }
    setLoading(false)
  }

  const handleSeckill = async (packId) => {
    if (!user) { alert('请先登录'); return }
    setSeckilling(packId)
    try {
      const res = await seckillCreditPack(packId)
      if (res.success) {
        alert('秒杀成功！')
        loadData()
      } else {
        alert(res.errorMsg || '秒杀失败')
      }
    } catch {
      alert('秒杀失败')
    }
    setSeckilling(null)
  }

  const handleSubmitReview = async () => {
    if (!form.title.trim() || !form.content.trim()) return
    if (!user) { alert('请先登录'); return }
    setSubmitting(true)
    try {
      const res = await submitReview({ agentId, title: form.title, content: form.content })
      if (res.success) {
        setForm({ title: '', content: '' })
        setShowForm(false)
        loadData()
      } else {
        alert(res.errorMsg || '提交失败')
      }
    } catch {
      alert('提交失败')
    }
    setSubmitting(false)
  }

  const handleLike = async (id) => {
    try {
      await likeReview(id)
      loadData()
    } catch {}
  }

  const handleFollow = async () => {
    if (!user) { alert('请先登录'); return }
    try {
      if (following) {
        await unfollowUser(user.id)
        setFollowing(false)
      } else {
        await followUser(user.id)
        setFollowing(true)
      }
    } catch {}
  }

  if (loading) {
    return <div className="agent-detail"><div className="agent-loading">加载中...</div></div>
  }

  if (!agent) {
    return <div className="agent-detail"><div className="agent-empty">智能体不存在</div></div>
  }

  const images = agent.images ? agent.images.split(',') : []
  const regularPacks = creditPacks.filter(p => p.type === 0)
  const seckillPacks = creditPacks.filter(p => p.type === 1)

  return (
    <div className="agent-detail">
      <button className="back-btn" onClick={onBack}>← 返回列表</button>

      {/* 智能体信息 */}
      <div className="agent-detail-header">
        <div className="agent-detail-images">
          {images.length > 0 ? (
            <img src={images[0]} alt={agent.name} className="agent-detail-main-img" />
          ) : (
            <div className="agent-detail-placeholder">🤖</div>
          )}
          {images.length > 1 && (
            <div className="agent-detail-thumbs">
              {images.slice(1, 4).map((img, i) => (
                <img key={i} src={img} alt="" className="agent-detail-thumb" />
              ))}
            </div>
          )}
        </div>
        <div className="agent-detail-info">
          <h1>{agent.name}</h1>
          <p className="agent-detail-desc">{agent.description}</p>
          <div className="agent-detail-stats">
            <div className="stat-item">
              <span className="stat-value">{(agent.score / 10).toFixed(1)}</span>
              <span className="stat-label">评分</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{agent.sold}</span>
              <span className="stat-label">调用量</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{agent.comments}</span>
              <span className="stat-label">评价数</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">¥{agent.avgPrice}</span>
              <span className="stat-label">均价/次</span>
            </div>
          </div>
          <div className="agent-detail-location">
            📍 {agent.area} · {agent.address}
          </div>
        </div>
      </div>

      {/* 积分套餐 */}
      {(regularPacks.length > 0 || seckillPacks.length > 0) && (
        <div className="credit-pack-section">
          <h3>积分套餐</h3>

          {seckillPacks.length > 0 && (
            <div className="seckill-packs">
              <h4 className="seckill-title">⚡ 限时秒杀</h4>
              <div className="pack-grid">
                {seckillPacks.map(pack => (
                  <div key={pack.id} className="pack-card seckill">
                    <div className="pack-header">
                      <span className="pack-title">{pack.title}</span>
                      <span className="pack-badge">秒杀</span>
                    </div>
                    <p className="pack-subtitle">{pack.subTitle}</p>
                    <div className="pack-prices">
                      <span className="pack-pay">¥{(pack.payValue / 100).toFixed(2)}</span>
                      <span className="pack-actual">原价 ¥{(pack.actualValue / 100).toFixed(2)}</span>
                    </div>
                    {pack.stock !== undefined && (
                      <div className="pack-stock">剩余 {pack.stock} 份</div>
                    )}
                    {pack.beginTime && pack.endTime && (
                      <div className="pack-time">
                        {new Date(pack.beginTime).toLocaleDateString()} - {new Date(pack.endTime).toLocaleDateString()}
                      </div>
                    )}
                    <button
                      className="pack-buy-btn seckill-btn"
                      onClick={() => handleSeckill(pack.id)}
                      disabled={seckilling === pack.id}
                    >
                      {seckilling === pack.id ? '抢购中...' : '立即秒杀'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {regularPacks.length > 0 && (
            <div className="regular-packs">
              <div className="pack-grid">
                {regularPacks.map(pack => (
                  <div key={pack.id} className="pack-card">
                    <div className="pack-header">
                      <span className="pack-title">{pack.title}</span>
                    </div>
                    <p className="pack-subtitle">{pack.subTitle}</p>
                    <div className="pack-prices">
                      <span className="pack-pay">¥{(pack.payValue / 100).toFixed(2)}</span>
                      <span className="pack-actual">价值 ¥{(pack.actualValue / 100).toFixed(2)}</span>
                    </div>
                    {pack.rules && (
                      <div className="pack-rules">{pack.rules.split('\\n').map((r, i) => <p key={i}>{r}</p>)}</div>
                    )}
                    <button className="pack-buy-btn">购买套餐</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 评价区域 */}
      <div className="review-section">
        <div className="review-header">
          <h3>用户评价 ({reviews.length})</h3>
          <button className="review-add-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? '取消' : '+ 写评价'}
          </button>
        </div>

        {showForm && (
          <div className="review-form">
            <input
              type="text"
              placeholder="评价标题"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />
            <textarea
              placeholder="分享你的使用体验..."
              rows={4}
              value={form.content}
              onChange={e => setForm({ ...form, content: e.target.value })}
            />
            <button
              className="review-submit-btn"
              onClick={handleSubmitReview}
              disabled={submitting}
            >
              {submitting ? '提交中...' : '提交评价'}
            </button>
          </div>
        )}

        {reviews.length === 0 ? (
          <div className="review-empty">暂无评价，来写第一条吧</div>
        ) : (
          <div className="review-list">
            {reviews.map(r => (
              <div key={r.id} className="review-item">
                <div className="review-item-header">
                  <div className="review-user">
                    <span className="review-user-icon">👤</span>
                    <span className="review-user-name">{r.name || '匿名用户'}</span>
                  </div>
                  <span className="review-time">{r.createTime?.split('T')[0] || r.createTime?.split(' ')[0]}</span>
                </div>
                <h4 className="review-title">{r.title}</h4>
                <p className="review-content">{r.content}</p>
                <div className="review-actions">
                  <button
                    className={`like-btn ${r.isLike ? 'liked' : ''}`}
                    onClick={() => handleLike(r.id)}
                  >
                    👍 {r.liked || 0}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
