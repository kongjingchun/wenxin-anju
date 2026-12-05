const { ensureLogin } = require('./utils/auth')

App({
  globalData: {
    user: null,
    resident: null,
    cloudReady: false
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上基础库以使用云能力')
      return
    }

    wx.cloud.init({
      // 在微信开发者工具中开通云开发后，填入环境 ID
      // env: 'your-env-id',
      traceUser: true
    })
    this.globalData.cloudReady = true

    ensureLogin(this).catch((err) => {
      console.warn('启动登录未完成', err)
    })
  }
})
