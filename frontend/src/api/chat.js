const BASE_URL = '/api'

// 从 localStorage 获取 token
function getToken() {
  return localStorage.getItem('token')
}

// 保存 token 到 localStorage
export function saveToken(token) {
  localStorage.setItem('token', token)
}

// 清除 token
export function clearToken() {
  localStorage.removeItem('token')
}

async function request(url, options = {}) {
  const token = getToken()
  const headers = {
    ...options.headers,
  }
  if (token) {
    headers['authorization'] = token
  }
  const res = await fetch(url, { credentials: 'include', ...options, headers })
  return res.json()
}

// ====== 用户 ======

export async function login(data) {
  return request(`${BASE_URL}/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
}

export async function sendCode(phone) {
  return request(`${BASE_URL}/user/code?phone=${encodeURIComponent(phone)}`, {
    method: 'POST'
  })
}

export async function fetchCurrentUser() {
  return request(`${BASE_URL}/user/me`)
}

export async function fetchUserInfo(userId) {
  return request(`${BASE_URL}/user/info/${userId}`)
}

export async function fetchUser(userId) {
  return request(`${BASE_URL}/user/${userId}`)
}

export async function userSign() {
  return request(`${BASE_URL}/user/sign`, { method: 'POST' })
}

export async function fetchSignCount() {
  return request(`${BASE_URL}/user/sign/count`)
}

// ====== 智能体 ======

export async function fetchAgentTypes() {
  return request(`${BASE_URL}/agent-type/list`)
}

export async function fetchAgentsByType(typeId, current = 1, x, y) {
  let url = `${BASE_URL}/agent/of/type?typeId=${typeId}&current=${current}`
  if (x !== undefined && y !== undefined) {
    url += `&x=${x}&y=${y}`
  }
  return request(url)
}

export async function fetchAgents(name = '', current = 1) {
  let url = `${BASE_URL}/agent/of/name?current=${current}`
  if (name) url += `&name=${encodeURIComponent(name)}`
  return request(url)
}

export async function fetchAgentDetail(id) {
  return request(`${BASE_URL}/agent/${id}`)
}

// ====== 技能 ======

export async function fetchSkills(category) {
  const url = category
    ? `${BASE_URL}/skill/of/category?category=${encodeURIComponent(category)}&current=1`
    : `${BASE_URL}/skill/of/name?current=1`
  return request(url)
}

export async function fetchSkillDetail(id) {
  return request(`${BASE_URL}/skill/${id}`)
}

export async function searchSkills(name, current = 1) {
  return request(`${BASE_URL}/skill/of/name?name=${encodeURIComponent(name)}&current=${current}`)
}

// ====== 评价 ======

export async function fetchSkillReviews(skillId, current = 1) {
  return request(`${BASE_URL}/review/of/skill/${skillId}?current=${current}`)
}

export async function fetchAgentReviews(agentId) {
  return request(`${BASE_URL}/review/of/skill/${agentId}?current=1`)
}

export async function submitReview(review) {
  return request(`${BASE_URL}/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review)
  })
}

export async function likeReview(id) {
  return request(`${BASE_URL}/review/like/${id}`, { method: 'PUT' })
}

export async function fetchHotReviews(current = 1) {
  return request(`${BASE_URL}/review/hot?current=${current}`)
}

export async function fetchMyReviews(current = 1) {
  return request(`${BASE_URL}/review/of/me?current=${current}`)
}

export async function fetchFollowReviews(lastId, offset = 0) {
  return request(`${BASE_URL}/review/of/follow?lastId=${lastId}&offset=${offset}`)
}

// ====== 收藏 ======

export async function favoriteSkill(skillId) {
  return request(`${BASE_URL}/skill/favorite/${skillId}`, { method: 'POST' })
}

export async function unfavoriteSkill(skillId) {
  return request(`${BASE_URL}/skill/unfavorite/${skillId}`, { method: 'DELETE' })
}

export async function isFavorited(skillId) {
  return request(`${BASE_URL}/skill/is-favorited/${skillId}`)
}

export async function fetchUserFavorites(userId, current = 1) {
  return request(`${BASE_URL}/skill/favorites/${userId}?current=${current}`)
}

// ====== VIP ======

export async function seckillDailyFreeVip() {
  return request(`${BASE_URL}/vip/seckill`, { method: 'POST' })
}

export async function checkVipStatus() {
  return request(`${BASE_URL}/vip/check`)
}

export async function fetchVipInfo() {
  return request(`${BASE_URL}/vip/info`)
}

// ====== 关注 ======

export async function followUser(userId) {
  return request(`${BASE_URL}/follow/${userId}/true`, { method: 'PUT' })
}

export async function unfollowUser(userId) {
  return request(`${BASE_URL}/follow/${userId}/false`, { method: 'PUT' })
}

export async function isFollowing(userId) {
  return request(`${BASE_URL}/follow/or/not/${userId}`)
}

export async function fetchCommonFollows(userId) {
  return request(`${BASE_URL}/follow/common/${userId}`)
}

// ====== 积分套餐 ======

export async function fetchCreditPacks(agentId) {
  return request(`${BASE_URL}/credit-pack/list/${agentId}`)
}

export async function seckillCreditPack(creditPackId) {
  return request(`${BASE_URL}/credit-order/seckill/${creditPackId}`, { method: 'POST' })
}

// ====== 对话 ======

export async function fetchSessions() {
  return request(`${BASE_URL}/chat/sessions`)
}

export async function fetchMessages(sessionId) {
  return request(`${BASE_URL}/chat/messages/${sessionId}`)
}

export async function sendMessageStream(params, onChunk, onDone, onError, onSession) {
  try {
    const token = getToken()
    const headers = {
      'Content-Type': 'application/json',
    }
    if (token) {
      headers['authorization'] = token
    }
    const res = await fetch(`${BASE_URL}/chat/send`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify(params)
    })
    if (!res.ok) {
      const errText = await res.text()
      console.error('HTTP错误:', res.status, errText)
      onError(new Error(`HTTP ${res.status}`))
      return
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let hasContent = false
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      hasContent = true
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop()
      for (const line of lines) {
        if (line.startsWith('event:session')) {
          continue
        } else if (line.startsWith('event:done')) {
          onDone()
        } else if (line.startsWith('event:error')) {
          onError(new Error('Stream error'))
        } else if (line.startsWith('data:')) {
          const data = line.slice(5).trim()
          try {
            const json = JSON.parse(data)
            if (json.sessionId !== undefined) {
              onSession(json.sessionId)
            } else if (json.status === 'ok') {
              onDone()
            } else if (json.message) {
              onError(new Error(json.message))
            }
          } catch {
            if (data) onChunk(data)
          }
        }
      }
    }
    if (!hasContent) {
      onError(new Error('无响应'))
    }
  } catch (err) {
    console.error('发送消息异常:', err)
    onError(err)
  }
}
