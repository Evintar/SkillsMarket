import { useState, useEffect } from 'react'
import { fetchSkillReviews, submitReview, likeReview } from '../api/chat'

const CATEGORY_ICONS = {
  '文档': '📄', '画图': '🎨', '法律': '⚖️', '金融': '📈',
  '教育': '📖', '文本': '📝', '代码': '💻', '创作': '🎯',
  '搜索': '🔍', '翻译': '🌐', '计算': '🧮', '默认': '⚡',
}

function getSkillIcon(skill) {
  if (skill.icon && skill.icon !== '?') return skill.icon
  return CATEGORY_ICONS[skill.category] || CATEGORY_ICONS['默认']
}

export default function SkillDetail({ skill, onBack }) {
  const [reviews, setReviews] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', content: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (skill) loadReviews()
  }, [skill])

  const loadReviews = async () => {
    try {
      const res = await fetchSkillReviews(skill.id)
      if (res.success) setReviews(res.data || [])
    } catch (err) {
      console.error('加载评价失败:', err)
    }
  }

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.content.trim()) return
    setSubmitting(true)
    try {
      const res = await submitReview({
        skillId: skill.id,
        title: form.title,
        content: form.content
      })
      if (res.success) {
        setForm({ title: '', content: '' })
        setShowForm(false)
        loadReviews()
      } else {
        alert(res.errorMsg || '提交失败，请先登录')
      }
    } catch (err) {
      alert('提交失败，请先登录')
    }
    setSubmitting(false)
  }

  const handleLike = async (id) => {
    try {
      await likeReview(id)
      loadReviews()
    } catch (err) {
      console.error('点赞失败:', err)
    }
  }

  if (!skill) return null

  return (
    <div className="skill-detail">
      {/* 返回按钮 */}
      <button className="back-btn" onClick={onBack}>← 返回技能列表</button>

      {/* 技能信息卡片 */}
      <div className="skill-detail-header">
        <div className="skill-detail-icon">{getSkillIcon(skill)}</div>
        <div className="skill-detail-info">
          <h2>{skill.name}</h2>
          <p className="skill-detail-desc">{skill.description}</p>
          <div className="skill-detail-meta">
            <span className="skill-category-tag">{skill.category}</span>
            <span>⭐ {(skill.score / 10).toFixed(1)} 分</span>
            <span>🔥 {skill.sold} 次调用</span>
            <span>💬 {reviews.length} 条评价</span>
          </div>
          {skill.apiUrl && (
            <div className="skill-detail-api">API: {skill.apiUrl}</div>
          )}
        </div>
      </div>

      {/* 评价区域 */}
      <div className="review-section">
        <div className="review-header">
          <h3>用户评价</h3>
          <button className="review-add-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? '取消' : '+ 写评价'}
          </button>
        </div>

        {/* 评价表单 */}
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
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? '提交中...' : '提交评价'}
            </button>
          </div>
        )}

        {/* 评价列表 */}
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
                  <span className="review-time">{r.createTime?.split('T')[0]}</span>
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
