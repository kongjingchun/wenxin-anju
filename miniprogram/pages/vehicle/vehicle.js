const { getResident, requireResident } = require('../../utils/auth')

Page({
  data: {
    resident: null
  },

  onShow() {
    const resident = getResident()
    this.setData({ resident })
    if (!resident) {
      requireResident({ redirect: false })
    }
  },

  goBind() {
    wx.navigateTo({ url: '/pages/bind/bind' })
  }
})
