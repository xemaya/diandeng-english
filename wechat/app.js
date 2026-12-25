const Store = require('./lib/store'), sync = require('./lib/sync');
App({
  onLaunch() {
    /* 手机静音键打开时也能听到老师说话 */
    if (wx.setInnerAudioOption) wx.setInnerAudioOption({ obeyMuteSwitch: false });
    sync.pull();
  },
  onHide() { sync.push(); },
  /* 顶部留多高：微信的胶囊按钮固定在右上角 */
  bars() {
    if (this.size) return this.size;
    const w = wx.getWindowInfo(), c = wx.getMenuButtonBoundingClientRect();
    return this.size = { bar: c.top - 8, under: c.bottom + 14, capw: w.windowWidth - c.left, safe: w.safeArea ? Math.max(0, w.screenHeight - w.safeArea.bottom) : 0 };
  },
  badge() {
    const n = Store.due().length;
    n ? wx.setTabBarBadge({ index: 1, text: String(n), fail() {} }) : wx.removeTabBarBadge({ index: 1, fail() {} });
  },
});
