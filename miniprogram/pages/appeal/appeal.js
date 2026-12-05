const { getResident } = require('../../utils/auth')

Page({
  data: {
    resident: null
  },

  onShow() {
    this.setData({ resident: getResident() })
  },

  goBind() {
    wx.navigateTo({ url: '/pages/bind/bind' })
  }
})
