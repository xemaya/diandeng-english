/* 配音放在服务器上，进课堂后按顺序先下载好，念的时候不用等 */
const { HOST } = require('./config'), Store = require('./store');
const got = {};
let job = 0;
const url = (course, id) => `${HOST}/audio/${course}/${id}.mp3`;

function prefetch(course, ids) {
  const me = ++job, list = ids.filter(i => !got[`${course}/${i}`]);
  const next = () => {
    const id = list.shift();
    if (!id || me !== job) return;
    wx.downloadFile({ url: url(course, id), success: r => { if (r.statusCode === 200) got[`${course}/${id}`] = r.tempFilePath; }, complete: next });
  };
  next(); next();
}
module.exports = { prefetch, stop: () => { job++; }, src: (course, id) => got[`${course}/${id}`] || url(course, id) };

let ok, no;
module.exports.ding = right => {
  try { wx.vibrateShort({ type: right ? 'light' : 'medium' }); } catch (e) {}
  if (Store.data.mute) return;
  if (!ok) { ok = wx.createInnerAudioContext(); ok.src = '/images/ok.wav'; no = wx.createInnerAudioContext(); no.src = '/images/no.wav'; }
  const a = right ? ok : no;
  a.stop(); a.play();
};
