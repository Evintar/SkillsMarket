import { useState, useEffect } from 'react'
import ChatArea from './components/ChatArea'
import SkillPage from './components/SkillPage'
import SkillDetail from './components/SkillDetail'
import SkillRankingPage from './components/SkillRankingPage'
import VipPage from './components/VipPage'
import LoginModal from './components/LoginModal'
import UserPage from './components/UserPage'
import { fetchSessions, fetchMessages, fetchSkills, fetchCurrentUser, clearToken } from './api/chat'
import './App.css'

const TABS = [
  { key: 'skill',      label: 'Skills市场', icon: '⚡' },
  { key: 'chat',       label: 'Skill Agent',  icon: '🤖' },
  { key: 'vip',        label: 'VIP',      icon: '👑' },
  { key: 'user',       label: '我的',     icon: '👤' },
]

function App() {
  const [user, setUser] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [tab, setTab] = useState('skill')
  const [sessions, setSessions] = useState([])
  const [currentSession, setCurrentSession] = useState(null)
  const [messages, setMessages] = useState([])
  const [skills, setSkills] = useState([])
  const [selectedSkill, setSelectedSkill] = useState(null)
  const [showRanking, setShowRanking] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  useEffect(() => {
    if (user) {
      loadSessions()
      loadSkills()
    }
  }, [user])

  useEffect(() => {
    if (currentSession) loadMessages(currentSession.id)
  }, [currentSession])

  const checkAuth = async () => {
    try {
      const res = await fetchCurrentUser()
      if (res.success && res.data) {
        setUser(res.data)
      }
    } catch {}
    setAuthChecked(true)
  }

  const loadSessions = async () => {
    try {
      const res = await fetchSessions()
      if (res.success) setSessions(res.data || [])
    } catch (err) { console.error('加载会话列表失败:', err) }
  }

  const loadMessages = async (sessionId) => {
    try {
      const res = await fetchMessages(sessionId)
      if (res.success) setMessages(res.data || [])
    } catch (err) { console.error('加载消息失败:', err) }
  }

  const loadSkills = async () => {
    try {
      const res = await fetchSkills()
      if (res.success) setSkills(res.data || [])
    } catch (err) { console.error('加载技能列表失败:', err) }
  }

  const handleLogin = (userData) => {
    setUser(userData)
    setTab('skill')
  }

  const handleLogout = () => {
    setUser(null)
    setSessions([])
    setMessages([])
    setCurrentSession(null)
    clearToken()  // 清除 token
    setTab('skill')
  }

  const handleNewChat = () => {
    setCurrentSession(null)
    setMessages([])
  }

  const handleSessionCreated = (sessionId) => {
    loadSessions()
    setCurrentSession({ id: sessionId })
  }

  const handleSkillClick = (skill) => {
    setSelectedSkill(skill)
    setTab('skillDetail')
  }

  if (!authChecked) {
    return <div className="app-loading">加载中...</div>
  }

  return (
    <div className="app">
      {/* 顶部导航栏 */}
      <div className="top-nav">
        <div className="top-nav-left">
          <div className="logo">⚡ SkillsHub</div>
          <nav className="nav-links">
            <a
              href="#"
              className={`nav-link ${tab === 'skill' && !showRanking ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setTab('skill'); setSelectedSkill(null); setShowRanking(false); }}
            >
              全部技能
            </a>
            <a
              href="#"
              className={`nav-link ${showRanking ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setTab('skill'); setShowRanking(true); }}
            >
              排行榜
            </a>
            <a
              href="#"
              className={`nav-link ${tab === 'chat' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setTab('chat'); }}
            >
              🤖 Skill Agent
            </a>
            <a
              href="#"
              className={`nav-link ${tab === 'vip' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setTab('vip'); }}
            >
              👑 VIP
            </a>
            {user && (
              <a
                href="#"
                className={`nav-link ${tab === 'user' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setTab('user'); }}
              >
                关于
              </a>
            )}
          </nav>
        </div>
        <div className="top-nav-right">
          {user ? (
            <>
              <div className="user-info">
                <div className="user-avatar">
                  {user.icon ? <img src={user.icon} alt="" /> : user.nickName?.[0] || 'U'}
                </div>
                <span className="user-name">{user.nickName}</span>
              </div>
              <button className="logout-btn" onClick={handleLogout}>退出</button>
            </>
          ) : (
            <button className="nav-login-btn" onClick={() => setShowLoginModal(true)}>登录</button>
          )}
        </div>
      </div>

      {/* 主区域 */}
      <div className="main-content">
        {tab === 'chat' && (
          <ChatArea
            session={currentSession}
            messages={messages}
            skill={selectedSkill}
            onMessagesUpdate={setMessages}
            onSessionCreated={handleSessionCreated}
          />
        )}

        {tab === 'skill' && !showRanking && (
          <SkillPage onSkillClick={handleSkillClick} />
        )}

        {tab === 'skill' && showRanking && (
          <SkillRankingPage
            onBack={() => setShowRanking(false)}
            onSkillClick={handleSkillClick}
          />
        )}

        {tab === 'skillDetail' && (
          <SkillDetail
            skill={selectedSkill}
            onBack={() => { setTab('skill'); setSelectedSkill(null); }}
          />
        )}

        {tab === 'user' && user && (
          <UserPage user={user} onLogout={handleLogout} />
        )}

        {tab === 'vip' && user && (
          <VipPage user={user} />
        )}
      </div>

      {/* 登录弹窗 */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={handleLogin}
      />
    </div>
  )
}

export default App
