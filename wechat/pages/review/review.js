/* 错题本：今天要考的，和每节课攒下来的错题 */
const Store = require('../../lib/store'), { book, slips } = require('../../lib/report');
Page({
  data: { n: 0, list: [], next: null, me: Store.look(), up: false, hop: '', sheet: null, under: 90 },
  onLoad() { this.setData({ under: getApp().bars().under }); },
  onShow() { this.setData(Object.assign({ n: Store.due().length, me: Store.look(), up: true, sheet: null }, book())); getApp().badge(); },
  onHide() { this.setData({ up: false }); },
  hop() { this.setData({ hop: 'hop' }); clearTimeout(this.t); this.t = setTimeout(() => this.setData({ hop: '' }), 420); },
  start() { wx.navigateTo({ url: '/pages/lesson/lesson?id=review' }); },
  open(e) { const l = this.data.list.find(x => x.id === e.currentTarget.dataset.id); this.setData({ sheet: { name: l.name, slips: slips(l.id) } }); },
  shut() { this.setData({ sheet: null }); },
  none() {},
});
