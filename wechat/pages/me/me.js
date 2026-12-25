/* 我的：登录、头像名字、三个数字、设置 */
const Store = require('../../lib/store'), sync = require('../../lib/sync'), { FACES } = require('../../lib/faces');
Page({
  data: { user: null, me: Store.look(), faces: FACES, nums: [], mute: false, sure: false, sheet: null, under: 90 },
  onLoad() { this.setData({ under: getApp().bars().under }); },
  onShow() {
    this.draw(); getApp().badge();
    if (getApp().wantLogin) { getApp().wantLogin = false; this.login(); }
  },
  draw() {
    const t = Store.totals(), d = Store.data;
    this.setData({ user: d.user, me: Store.look(), mute: !!d.mute, sure: false, nums: [{ n: t.days, t: '学习天数' }, { n: t.finished, t: '学完课程' }, { n: t.lit, t: '答对题数' }] });
  },
  async login() {
    wx.showLoading({ title: '登录中', mask: true });
    try { const u = await sync.login(); wx.hideLoading(); this.draw(); getApp().badge(); if (!u.name) this.edit(); }
    catch (e) { wx.hideLoading(); wx.showToast({ title: '暂时登录不了，稍后再试', icon: 'none' }); }
  },

  /* 选形象，不用登录。登录后还能填名字、用微信头像 */
  edit() { const u = Store.data.user || {}, me = Store.look(); this.setData({ sheet: { name: u.name || '', id: me.id, photo: me.photo ? me.src : '' } }); wx.hideTabBar({ fail() {} }); },
  choose(e) { this.setData({ 'sheet.id': e.currentTarget.dataset.id, 'sheet.photo': '' }); },
  shut() { this.setData({ sheet: null }); wx.showTabBar({ fail() {} }); },
  none() {},
  pick(e) {
    const path = e.detail.avatarUrl;
    const use = p => wx.getFileSystemManager().readFile({ filePath: p, encoding: 'base64', success: r => {
      if (r.data.length > 120000) return wx.showToast({ title: '图片太大，换一张', icon: 'none' });
      this.setData({ 'sheet.id': '', 'sheet.photo': 'data:image/jpeg;base64,' + r.data });
    } });
    wx.compressImage({ src: path, quality: 70, compressedWidth: 200, success: r => use(r.tempFilePath), fail: () => use(path) });
  },
  name(e) { this.data.sheet.name = e.detail.value; },
  async done() {
    const { name, id, photo } = this.data.sheet, avatar = photo || id;
    this.shut();
    if (id) { Store.data.face = id; Store.save(); }
    if (Store.data.user) try { await sync.profile({ name: name.trim().slice(0, 10) || '新同学', avatar }); }
    catch (e) { wx.showToast({ title: '没有保存到服务器', icon: 'none' }); }
    this.draw();
  },

  sound() { Store.data.mute = Store.data.mute ? 0 : 1; Store.save(); this.setData({ mute: !!Store.data.mute }); },
  clear() { if (!this.data.sure) return this.setData({ sure: true }); Store.clear(); this.draw(); getApp().badge(); },
  async out() { await sync.out(); this.draw(); },
});
