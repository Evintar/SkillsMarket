import { useState, useEffect } from 'react'
import { fetchCurrentUser, fetchUserInfo, userSign, fetchSignCount } from '../api/chat'

export default function UserPage({ user, onLogout }) {
  const [userInfo, setUserInfo] = useState(null)
  const [signCount, setSignCount] = useState(0)
  const [signed, setSigned] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.id) {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    setLoading(true)
    try {
      const [infoRes, countRes] = await Promise.all([
        fetchUserInfo(user.id),
        fetchSignCount()
      ])
      if (infoRes.success && infoRes.data) setUserInfo(infoRes.data)
      if (countRes.success) {
        setSignCount(countRes.data?.count || countRes.data || 0)
        setSigned(countRes.data?.isSigned || false)
      }
    } catch (err) {
      console.error('加载用户信息失败:', err)
    }
    setLoading(false)
  }

  const handleSign = async () => {
    if (signed) return
    try {
      const res = await userSign()
      if (res.success) {
        setSigned(true)
        setSignCount(prev => prev + 1)
      } else {
        alert(res.errorMsg || '签到失败')
      }
    } catch {
      alert('签到失败')
    }
  }

  if (loading) {
    return <div className="user-page"><div className="user-loading">加载中...</div></div>
  }

  return (
    <div className="user-page">
      {/* 用户卡片 */}
      <div className="user-card">
        <div className="user-avatar">
          {user?.icon ? (
            <img src={user.icon} alt="" />
          ) : (
            <span className="user-avatar-text">{user?.nickName?.[0] || 'U'}</span>
          )}
        </div>
        <div className="user-basic">
          <h2>{user?.nickName || '用户'}</h2>
          <p className="user-id">ID: {user?.id}</p>
        </div>
      </div>

      {/* 签到卡片 */}
      <div className="sign-card">
        <div className="sign-info">
          <div className="sign-count">
            <span className="sign-count-num">{signCount}</span>
            <span className="sign-count-label">连续签到天数</span>
          </div>
          <button
            className={`sign-btn ${signed ? 'signed' : ''}`}
            onClick={handleSign}
            disabled={signed}
          >
            {signed ? '已签到' : '签到'}
          </button>
        </div>
      </div>

      {/* 用户详情 */}
      {userInfo && (
        <div className="user-info-card">
          <h3>个人信息</h3>
          <div className="user-info-grid">
            <div className="user-info-item">
              <span className="info-label">城市</span>
              <span className="info-value">{userInfo.city || '-'}</span>
            </div>
            <div className="user-info-item">
              <span className="info-label">性别</span>
              <span className="info-value">{userInfo.gender === 1 ? '女' : '男'}</span>
            </div>
            <div className="user-info-item">
              <span className="info-label">生日</span>
              <span className="info-value">{userInfo.birthday || '-'}</span>
            </div>
            <div className="user-info-item">
              <span className="info-label">积分</span>
              <span className="info-value highlight">{userInfo.credits || 0}</span>
            </div>
            <div className="user-info-item">
              <span className="info-label">会员等级</span>
              <span className="info-value highlight">Lv.{userInfo.level || 0}</span>
            </div>
            <div className="user-info-item">
              <span className="info-label">粉丝</span>
              <span className="info-value">{userInfo.fans || 0}</span>
            </div>
            <div className="user-info-item">
              <span className="info-label">关注</span>
              <span className="info-value">{userInfo.followee || 0}</span>
            </div>
          </div>
          {userInfo.introduce && (
            <div className="user-intro">
              <span className="info-label">简介</span>
              <p>{userInfo.introduce}</p>
            </div>
          )}
        </div>
      )}

      {/* 退出登录 */}
      <button className="logout-btn" onClick={onLogout}>退出登录</button>
    </div>
  )
}
