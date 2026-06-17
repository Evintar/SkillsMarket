import { useState, useEffect } from 'react'
import { fetchAgentTypes, fetchAgentsByType, fetchAgents } from '../api/chat'

export default function AgentPage({ onAgentClick }) {
  const [types, setTypes] = useState([])
  const [agents, setAgents] = useState([])
  const [selectedType, setSelectedType] = useState(null)
  const [searchName, setSearchName] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadTypes()
    loadAllAgents()
  }, [])

  const loadTypes = async () => {
    try {
      const res = await fetchAgentTypes()
      if (res.success) setTypes(res.data || [])
    } catch (err) {
      console.error('加载分类失败:', err)
    }
  }

  const loadAllAgents = async (name = '') => {
    setLoading(true)
    try {
      const res = await fetchAgents(name)
      if (res.success) setAgents(res.data || [])
    } catch (err) {
      console.error('加载智能体失败:', err)
    }
    setLoading(false)
  }

  const loadAgentsByType = async (typeId) => {
    setLoading(true)
    try {
      const res = await fetchAgentsByType(typeId)
      if (res.success) setAgents(res.data || [])
    } catch (err) {
      console.error('加载智能体失败:', err)
    }
    setLoading(false)
  }

  const handleTypeClick = (typeId) => {
    if (selectedType === typeId) {
      setSelectedType(null)
      loadAllAgents(searchName)
    } else {
      setSelectedType(typeId)
      setSearchName('')
      loadAgentsByType(typeId)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setSelectedType(null)
    loadAllAgents(searchName)
  }

  const scoreDisplay = (score) => (score / 10).toFixed(1)

  return (
    <div className="agent-page">
      {/* 搜索栏 */}
      <form className="agent-search" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="搜索智能体..."
          value={searchName}
          onChange={e => setSearchName(e.target.value)}
        />
        <button type="submit" className="agent-search-btn">搜索</button>
      </form>

      {/* 分类标签 */}
      <div className="category-tabs">
        <button
          className={`category-tab ${selectedType === null ? 'active' : ''}`}
          onClick={() => { setSelectedType(null); loadAllAgents(searchName) }}
        >
          全部
        </button>
        {types.map(t => (
          <button
            key={t.id}
            className={`category-tab ${selectedType === t.id ? 'active' : ''}`}
            onClick={() => handleTypeClick(t.id)}
          >
            {t.name}
          </button>
        ))}
      </div>

      {/* 智能体卡片列表 */}
      {loading ? (
        <div className="agent-loading">加载中...</div>
      ) : agents.length === 0 ? (
        <div className="agent-empty">暂无智能体数据</div>
      ) : (
        <div className="agent-grid">
          {agents.map(agent => (
            <div
              key={agent.id}
              className="agent-card"
              onClick={() => onAgentClick(agent)}
            >
              <div className="agent-card-image">
                {agent.images ? (
                  <img src={agent.images.split(',')[0]} alt={agent.name} />
                ) : (
                  <div className="agent-card-placeholder">🤖</div>
                )}
              </div>
              <div className="agent-card-body">
                <h3>{agent.name}</h3>
                <p className="agent-card-desc">{agent.description}</p>
                <div className="agent-card-meta">
                  <span className="agent-score">⭐ {scoreDisplay(agent.score)}</span>
                  <span className="agent-sold">🔥 {agent.sold}</span>
                  <span className="agent-comments">💬 {agent.comments}</span>
                </div>
                <div className="agent-card-footer">
                  <span className="agent-price">¥{agent.avgPrice}/次</span>
                  <span className="agent-area">{agent.area}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
