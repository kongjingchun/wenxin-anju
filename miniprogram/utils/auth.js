/**
 * 登录与住户身份校验
 * - 云开发可用时走 login 云函数
 * - 本地无云环境时回退到本地缓存，便于先看页面
 */

const STORAGE_KEY = 'wxaju_session'

function readSession() {
  try {
    return wx.getStorageSync(STORAGE_KEY) || null
  } catch (e) {
    return null
  }
}

function writeSession(session) {
  wx.setStorageSync(STORAGE_KEY, session || {})
}

function applySession(app, session) {
  if (!app) return session
  app.globalData.user = session && session.user ? session.user : null
  app.globalData.resident = session && session.resident ? session.resident : null
  return session
}

function mockLogin() {
  const cached = readSession()
  if (cached && cached.user) {
    return cached
  }
  return {
    user: {
      openid: 'local-dev-openid',
      role: 'resident'
    },
    resident: null
  }
}

async function callLogin() {
  const res = await wx.cloud.callFunction({
    name: 'login',
    data: {}
  })
  const result = (res && res.result) || {}
  if (!result.ok) {
    throw new Error(result.message || '登录失败')
  }
  return {
    user: result.user,
    resident: result.resident || null
  }
}

async function ensureLogin(appInstance) {
  const app = appInstance || getApp()
  let session

  try {
    if (wx.cloud && app.globalData.cloudReady) {
      session = await callLogin()
    } else {
      session = mockLogin()
    }
  } catch (err) {
    console.warn('云函数登录失败，使用本地会话', err)
    session = mockLogin()
  }

  writeSession(session)
  applySession(app, session)
  return session
}

function getResident() {
  const app = getApp()
  if (app && app.globalData.resident) {
    return app.globalData.resident
  }
  const session = readSession()
  return (session && session.resident) || null
}

function requireResident(options = {}) {
  const resident = getResident()
  if (resident) return true

  const redirect = options.redirect !== false
  if (redirect) {
    wx.navigateTo({
      url: '/pages/bind/bind'
    })
  }
  return false
}

function setResident(resident) {
  const app = getApp()
  const session = readSession() || { user: app.globalData.user }
  session.resident = resident
  writeSession(session)
  applySession(app, session)
}

function clearResident() {
  setResident(null)
}

module.exports = {
  ensureLogin,
  getResident,
  requireResident,
  setResident,
  clearResident,
  readSession,
  writeSession
}
