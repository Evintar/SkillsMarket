import { useState, useEffect } from 'react'
import { fetchHotReviews, likeReview, fetchUser } from '../api/chat'

export default function HotReviewsPage({ onAgentClick }) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)

  useEffect(() => {
    loadReviews()
  }, [page])

  const loadReviews = async () => {
    setLoading(true)
    try {
      const res = await fetchHotReviews(page)
      if (res.success) {
        const list = res.data || []
        // enrich with user names
        const enriched = await Promise.all(list.map(async r => {
          if (!r.name && r.userId) {
            try {
              const userRes = await fetchUser(r.userId)
              if (userRes.success && userRes.data) {
                r.name = userRes.data.nickName
                r.icon = userRes.data.icon
              }
            } catch {}
          }
          return r
        }))
        setReviews(enriched)
      }
    } catch (err) {
      console.error('加载热门评测失败:', err)
    }
    setLoading(false)
  }

  const handleLike = async (id) => {
    try {
      await likeReview(id)
      loadReviews()
    } catch {}
  }

  return (
    <div className="hot-reviews-page">
      <h2 className="hot-reviews-title">🔥 热门评测</h2>

      {loading ? (
        <div className="hot-reviews-loading">加载中...</div>
      ) : reviews.length === 0 ? (
        <div className="hot-reviews-empty">暂无热门评测</div>
      ) : (
        <div className="hot-reviews-list">
          {reviews.map(r => (
            <div key={r.id} className="review-item hot-review">
              <div className="review-item-header">
                <div className="review-user">
                  <span className="review-user-icon">
                    {r.icon ? <img src={r.icon} alt="" className="review-user-avatar" /> : '👤'}
                  </span>
                  <span className="review-user-name">{r.name || '匿名用户'}</span>
                </div>
                <span className="review-time">{r.createTime?.split(' ')[0] || r.createTime?.split('T')[0]}</span>
              </div>
              <h4 className="review-title">{r.title}</h4>
              {r.images && (
                <div className="review-images">
                  {r.images.split(',').slice(0, 3).map((img, i) => (
                    <img key={i} src={img.trim()} alt="" className="review-image" />
                  ))}
                </div>
              )}
              <p className="review-content">{r.content}</p>
              <div className="review-actions">
                <button
                  className={`like-btn ${r.isLike ? 'liked' : ''}`}
                  onClick={() => handleLike(r.id)}
                >
                  👍 {r.liked || 0}
                </button>
                <span className="review-comments-count">💬 {r.comments || 0}</span>
                {r.agentId && (
                  <button
                    className="review-agent-link"
                    onClick={() => onAgentClick && onAgentClick({ id: r.agentId })}
                  >
                    查看智能体 →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 分页 */}
      <div className="hot-reviews-pagination">
        <button
          className="page-btn"
          disabled={page <= 1}
          onClick={() => setPage(p => p - 1)}
        >
          上一页
        </button>
        <span className="page-num">第 {page} 页</span>
        <button
          className="page-btn"
          disabled={reviews.length < 10}
          onClick={() => setPage(p => p + 1)}
        >
          下一页
        </button>
      </div>
    </div>
  )
}
