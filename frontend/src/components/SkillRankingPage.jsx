import { useState, useEffect } from 'react'
import { fetchSkills } from '../api/chat'

const CATEGORY_ICONS = {
  '文档': '📄', '画图': '🎨', '法律': '⚖️', '金融': '📈',
  '教育': '📖', '文本': '📝', '代码': '💻', '创作': '🎯',
  '搜索': '🔍', '翻译': '🌐', '计算': '🧮', '默认': '⚡',
}

function getSkillIcon(skill) {
  if (skill.icon && skill.icon !== '?') return skill.icon
  return CATEGORY_ICONS[skill.category] || CATEGORY_ICONS['默认']
}

const SORT_BY_OPTIONS = [
  { key: 'score', label: '评分最高' },
  { key: 'sold', label: '使用最多' },
]

export default function SkillRankingPage({ onBack, onSkillClick }) {
  const [skills, setSkills] = useState([])
  const [sortBy, setSortBy] = useState('score')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadRanking()
  }, [sortBy])

  const loadRanking = async () => {
    setLoading(true)
    try {
      const res = await fetchSkills()
      if (res.success) {
        let data = res.data || []
        data = sortSkills(data, sortBy)
        setSkills(data.slice(0, 20)) // Top 20
      }
    } catch (err) {
      console.error('加载排行榜失败:', err)
    }
    setLoading(false)
  }

  const sortSkills = (data, sortKey) => {
    const sorted = [...data]
    switch (sortKey) {
      case 'score':
        return sorted.sort((a, b) => b.score - a.score)
      case 'sold':
        return sorted.sort((a, b) => b.sold - a.sold)
      default:
        return sorted
    }
  }

  const getMedal = (index) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return index + 1
  }

  return (
    <div className="skill-ranking-page">
      <button className="back-btn" onClick={onBack}>← 返回技能列表</button>

      <div className="ranking-header">
        <h2>🏆 插件排行榜</h2>
        <div className="ranking-sort">
          <label>排序方式：</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            {SORT_BY_OPTIONS.map(opt => (
              <option key={opt.key} value={opt.key}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="skill-loading">加载中...</div>
      ) : skills.length === 0 ? (
        <div className="skill-empty">暂无数据</div>
      ) : (
        <div className="ranking-list">
          {skills.map((skill, index) => (
            <div key={skill.id} className="ranking-item" onClick={() => onSkillClick?.(skill)} style={{cursor: 'pointer'}}>
              <div className="ranking-position">{getMedal(index)}</div>
              <div className="ranking-icon">{getSkillIcon(skill)}</div>
              <div className="ranking-info">
                <h3>{skill.name}</h3>
                <p>{skill.description}</p>
                <div className="ranking-meta">
                  <span>👤 {skill.author || '官方'}</span>
                  <span>⭐ {skill.score / 10}分</span>
                  <span>🔥 {skill.sold} 次使用</span>
                  {skill.category && (
                    <span className="skill-tag skill-tag-category">{skill.category}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
