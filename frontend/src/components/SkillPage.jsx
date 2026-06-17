import { useState, useEffect } from 'react'
import { fetchSkills, searchSkills } from '../api/chat'

const CATEGORIES = [
  { key: '', label: '全部' },
  { key: '搜索', label: '搜索' },
  { key: '代码', label: '代码' },
  { key: '画图', label: '画图' },
  { key: '计算', label: '计算' },
  { key: '文档', label: '文档' },
  { key: '翻译', label: '翻译' },
  { key: '创作', label: '创作' },
  { key: '教育', label: '教育' },
  { key: '金融', label: '金融' },
  { key: '生活', label: '生活' },
  { key: '语音', label: '语音' },
  { key: '图像', label: '图像' },
  { key: '视频', label: '视频' },
]

const SORT_OPTIONS = [
  { key: 'score', label: '评分最高' },
  { key: 'sold', label: '使用最多' },
  { key: 'newest', label: '最新上架' },
]

const CATEGORY_ICONS = {
  '文档': '📄',
  '画图': '🎨',
  '法律': '⚖️',
  '金融': '📈',
  '教育': '📖',
  '文本': '📝',
  '代码': '💻',
  '创作': '🎯',
  '搜索': '🔍',
  '翻译': '🌐',
  '计算': '🧮',
  '默认': '⚡',
}

function getSkillIcon(skill) {
  if (skill.icon && skill.icon !== '?') {
    return skill.icon
  }
  return CATEGORY_ICONS[skill.category] || CATEGORY_ICONS['默认']
}

export default function SkillPage({ onSkillClick, onShowRanking }) {
  const [skills, setSkills] = useState([])
  const [category, setCategory] = useState('')
  const [sortBy, setSortBy] = useState('score')
  const [searchText, setSearchText] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadSkills()
  }, [category])

  const loadSkills = async () => {
    setLoading(true)
    try {
      let res
      if (searchText.trim()) {
        res = await searchSkills(searchText)
      } else {
        res = await fetchSkills(category || undefined)
      }
      if (res.success) {
        let data = res.data || []
        data = sortSkills(data, sortBy)
        setSkills(data)
      }
    } catch (err) {
      console.error('加载技能列表失败:', err)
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
      case 'newest':
        return sorted.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
      default:
        return sorted
    }
  }

  const handleSearch = async () => {
    await loadSkills()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="skill-page">
      {/* 搜索和筛选区 */}
      <div className="skill-search-bar">
        <div className="skill-search-left">
          <select
            className="skill-select"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value)
              setSkills(sortSkills(skills, e.target.value))
            }}
          >
            {SORT_OPTIONS.map(opt => (
              <option key={opt.key} value={opt.key}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div className="skill-search-right">
          <input
            type="text"
            className="skill-search-input"
            placeholder="🔍 搜索插件..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className="skill-search-btn" onClick={handleSearch}>
            搜索
          </button>
        </div>
      </div>

      {/* 分类标签 */}
      <div className="skill-category-tabs">
        {CATEGORIES.map(cat => (
          <button
            key={cat.key}
            className={`skill-category-tab ${category === cat.key ? 'active' : ''}`}
            onClick={() => {
              setCategory(cat.key)
              setSearchText('')
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* 技能网格列表 */}
      {loading ? (
        <div className="skill-loading">加载中...</div>
      ) : skills.length === 0 ? (
        <div className="skill-empty">暂无技能数据</div>
      ) : (
        <div className="skill-grid">
          {skills.map(skill => (
            <div
              key={skill.id}
              className="skill-card"
              onClick={() => onSkillClick(skill)}
            >
              <div className="skill-card-top">
                <span className="skill-card-icon">{getSkillIcon(skill)}</span>
                <h3 className="skill-card-title">{skill.name}</h3>
              </div>

              <div className="skill-card-meta">
                <span>👤 {skill.author || '官方'}</span>
                <span>⭐ {(skill.score / 10).toFixed(1)}</span>
                <span>🔥 {skill.sold}</span>
              </div>

              <p className="skill-card-desc">
                {skill.description}
              </p>

              <div className="skill-card-tags">
                {skill.category && (
                  <span className="skill-tag skill-tag-category">{skill.category}</span>
                )}
              </div>

              <div className="skill-card-bottom">
                <span className={`skill-card-type ${skill.isFree ? 'free' : 'paid'}`}>
                  {skill.isFree ? '免费' : '付费'}
                </span>
                <button
                  className="skill-action-btn skill-action-primary"
                  onClick={(e) => {
                    e.stopPropagation()
                    onSkillClick(skill)
                  }}
                >
                  查看详情
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
