import { useState, useRef, useEffect } from 'react'
import { sendMessageStream, fetchSkills } from '../api/chat'

export default function ChatArea({ session, messages, skill, onMessagesUpdate, onSessionCreated }) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const [skills, setSkills] = useState([])
  const [selectedSkill, setSelectedSkill] = useState(skill)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    loadSkills()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingText])

  const loadSkills = async () => {
    try {
      const res = await fetchSkills()
      if (res.success) setSkills(res.data || [])
    } catch (err) {
      console.error('加载技能列表失败:', err)
    }
  }

  const handleSend = async () => {
    const text = input.trim()
    if (!text || loading) return

    if (!selectedSkill) {
      alert('请先选择一个 Skill')
      return
    }

    // 添加用户消息到列表
    const userMsg = { role: 'user', content: text }
    const updatedMessages = [...messages, userMsg]
    onMessagesUpdate(updatedMessages)
    setInput('')
    setLoading(true)
    setStreamingText('')

    let fullResponse = ''
    let newSessionId = session?.id || null

    await sendMessageStream(
      {
        sessionId: session?.id || null,
        skillId: selectedSkill.id,
        message: text
      },
      // onChunk
      (chunk) => {
        fullResponse += chunk
        setStreamingText(fullResponse)
      },
      // onDone
      () => {
        if (fullResponse) {
          onMessagesUpdate([...updatedMessages, { role: 'assistant', content: fullResponse }])
        }
        setStreamingText('')
        setLoading(false)
      },
      // onError
      (err) => {
        console.error('发送失败:', err)
        if (fullResponse) {
          onMessagesUpdate([...updatedMessages, { role: 'assistant', content: fullResponse }])
        } else {
          onMessagesUpdate([...updatedMessages, { role: 'assistant', content: '[发送失败: ' + err.message + ']' }])
        }
        setStreamingText('')
        setLoading(false)
      },
      // onSession
      (sessionId) => {
        newSessionId = sessionId
        onSessionCreated(sessionId)
      }
    )
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const allMessages = [...messages]
  if (streamingText) {
    allMessages.push({ role: 'assistant', content: streamingText, streaming: true })
  }

  return (
    <div className="chat-page">
      {/* 技能选择器 */}
      <div className="skill-selector">
        <label>选择技能：</label>
        <select
          value={selectedSkill?.id || ''}
          onChange={(e) => {
            const skillId = parseInt(e.target.value)
            const selected = skills.find(s => s.id === skillId)
            setSelectedSkill(selected || null)
          }}
        >
          <option value="">请选择技能</option>
          {skills.map(s => (
            <option key={s.id} value={s.id}>{s.icon} {s.name}</option>
          ))}
        </select>
      </div>

      <div className="chat-header">
        {selectedSkill ? `🤖 Skill Agent - ${selectedSkill.name}` : '🤖 Skill Agent'}
      </div>

      {allMessages.length === 0 ? (
        <div className="empty-state">
          {selectedSkill ? '发送消息，让 Skill Agent 为你执行任务' : '请选择一个 Skill 开始体验'}
        </div>
      ) : (
        <div className="messages">
          {allMessages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              <div className="message-avatar">
                {msg.role === 'user' ? '我' : 'AI'}
              </div>
              <div className="message-bubble">
                {msg.content}
                {msg.streaming && <span className="cursor">|</span>}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      )}

      <div className="input-area">
        <input
          type="text"
          placeholder={selectedSkill ? `告诉 Skill Agent 你想做什么...` : '请先选择一个 Skill'}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading || !selectedSkill}
        />
        <button className="send-btn" onClick={handleSend} disabled={loading || !input.trim() || !selectedSkill}>
          {loading ? '回复中...' : '发送'}
        </button>
      </div>
    </div>
  )
}
