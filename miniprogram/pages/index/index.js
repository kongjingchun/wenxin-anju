const { ensureLogin, getResident } = require('../../utils/auth')

Page({
  data: {
    resident: null
  },

  onShow() {
    this.refresh()
  },

  async refresh() {
    try {
      await ensureLogin()
    } catch (e) {
      // ignore
    }
    this.setData({
      resident: getResident()
    })
  },

  goBind() {
    wx.navigateTo({ url: '/pages/bind/bind' })
  },

  goTab(e) {
    const path = e.currentTarget.dataset.path
    if (!path) return
    wx.switchTab({ url: path })
  }
})
