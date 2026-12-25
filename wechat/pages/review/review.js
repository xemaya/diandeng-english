/* 复习：到期的错题 */
const Store = require('../../lib/store');
Page({
  data: { n: 0, me: Store.look(), up: false, hop: '' },
  onShow() { this.setData({ n: Store.due().length, me: Store.look(), up: true }); getApp().badge(); },
  onHide() { this.setData({ up: false }); },
  hop() { this.setData({ hop: 'hop' }); clearTimeout(this.t); this.t = setTimeout(() => this.setData({ hop: '' }), 420); },
  start() { wx.navigateTo({ url: '/pages/lesson/lesson?id=review' }); },
});
