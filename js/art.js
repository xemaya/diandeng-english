/* 画面：人物、Tom 家的窗户、道具。全部是代码画的 SVG，放大不糊。 */
const Art = {
  /* 人物半身像。speaker 用来在说话时让嘴动起来 */
  face(who) {
    const P = {
      teacher: { sp: 't', skin: '#F6BE9A', shade: '#E39C78', hair: '#3A1526', top: '#FFE08A', top2: '#EFC45A',
        back: '<path d="M22 52C16 22 34 8 52 8s36 14 30 46c-1 10 2 16 6 22-12 4-22 0-24-4H40c-4 5-14 8-24 4 5-6 7-14 6-24z"/>',
        front: '<path d="M30 40c2-14 12-20 24-20 10 0 17 7 18 20-9-1-17-5-22-12-4 7-11 11-20 12z"/>' },
      boy: { sp: 's', skin: '#F2B58E', shade: '#DB9470', hair: '#2B1320', top: '#9FE6EA', top2: '#6CC9CF', back: '',
        front: '<path d="M28 44c-4-20 6-33 24-33 5-5 12-3 12 1 12 3 17 16 12 32-3-4-4-9-5-13-8 1-15-1-20-5-4 6-12 8-19 8-2 3-3 7-4 10z"/>' },
      girl: { sp: 's', skin: '#F8C6A4', shade: '#E5A482', hair: '#7A2E1E', top: '#C4EE9A', top2: '#97CC68',
        back: '<circle cx="80" cy="26" r="13"/><path d="M24 48C18 22 34 9 52 9s34 13 28 39z"/>',
        front: '<path d="M29 43c0-16 11-23 24-23 11 0 20 8 20 23-6-2-11-6-14-12-6 7-17 11-30 12z"/>' },
    }[who];
    return `<svg class="face sp-${P.sp}" viewBox="0 0 104 112" aria-hidden="true"><g fill="${P.hair}">${P.back}</g>
      <path d="M8 112c0-22 14-30 31-33h26c17 3 31 11 31 33z" fill="${P.top}"/><path d="M65 79c17 3 31 11 31 33H74c2-14-2-25-9-33z" fill="${P.top2}"/>
      <path d="M41 66h22v14c-4 8-18 8-22 0z" fill="${P.shade}"/><path d="M30 42c0-17 10-25 22-25s22 8 22 25-10 31-22 31-22-14-22-31z" fill="${P.skin}"/>
      <g fill="${P.hair}">${P.front}</g><circle cx="43" cy="47" r="2.6" fill="#2B1320"/><circle cx="61" cy="47" r="2.6" fill="#2B1320"/>
      <path class="smile" d="M45 58c4 4 10 4 14 0" fill="none" stroke="#8C3A2E" stroke-width="2.6" stroke-linecap="round"/><ellipse class="mouth" cx="52" cy="60" rx="5" ry="4.4" fill="#8C2F2A"/></svg>`;
  },

  /* Tom 家的窗户。mode: lit / drawn / dark / away */
  tomWindow() {
    return `<svg class="tom" data-mode="lit" viewBox="0 0 520 380" role="img" aria-label="Tom 家的窗户">
      <defs><clipPath id="pane"><rect x="40" y="26" width="440" height="296"/></clipPath>
      <linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#FFC96B"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B1A33"/><stop offset="1" stop-color="#5B2233"/></linearGradient></defs>
      <rect width="520" height="380" fill="#E4584A"/>
      <g fill="#D24A3E"><rect x="0" y="40" width="34" height="14"/><rect x="0" y="96" width="22" height="14"/><rect x="0" y="180" width="34" height="14"/><rect x="0" y="262" width="20" height="14"/><rect x="488" y="70" width="32" height="14"/><rect x="498" y="150" width="22" height="14"/><rect x="488" y="232" width="32" height="14"/><rect x="0" y="352" width="60" height="14"/><rect x="440" y="354" width="80" height="14"/></g>
      <g clip-path="url(#pane)">
        <rect x="40" y="26" width="440" height="296" fill="url(#glass)"/>
        <g class="room-dark"><path d="M208 214c0-16 12-22 26-22h86c14 0 26 6 26 22v80H196v-58z" fill="#30142A"/><path d="M118 90h44l14 44h-72z" fill="#30142A"/><path d="M138 134h6v150h-6z" fill="#30142A"/>
          <circle cx="396" cy="92" r="24" fill="#FFF3C9" opacity=".35"/><path d="M60 26l70 0-90 150V60z" fill="#fff" opacity=".07"/><path d="M160 26h34L60 322H40v-30z" fill="#fff" opacity=".05"/></g>
        <g class="room-lit"><rect x="40" y="26" width="440" height="296" fill="url(#warm)"/>
          <path d="M40 276h440v46H40z" fill="#E08A4E"/>
          <rect x="300" y="60" width="96" height="66" fill="#fff"/><path d="M306 120l26-34 18 20 14-14 26 28z" fill="#0E4F55"/>
          <path d="M118 90l44 0 14 44h-72z" fill="#E4584A"/><path d="M138 134h6v128h-6z" fill="#5B2233"/><path d="M118 262h46v8h-46z" fill="#5B2233"/>
          <path d="M104 134h72l40 142H64z" fill="#FFF3C9" opacity=".55"/>
          <path d="M208 214c0-16 12-22 26-22h86c14 0 26 6 26 22v62H208z" fill="#0E4F55"/><path d="M196 236c0-10 22-10 22 0v18h118v-18c0-10 22-10 22 0v46H196z" fill="#176B70"/>
          <path d="M392 214h76v50h-76z" fill="#2B1320"/><path class="tv" d="M397 219h66v40h-66z" fill="#9FE6EA"/><path d="M420 264h20v12h-20z" fill="#2B1320"/>
        </g>
        <g class="cloth l"><path d="M40 26h226v296H40z" fill="#9FE6EA"/><path d="M76 26v296M118 26v296M160 26v296M202 26v296M242 26v296" stroke="#74CBD1" stroke-width="10"/></g>
        <g class="cloth r"><path d="M254 26h226v296H254z" fill="#9FE6EA"/><path d="M284 26v296M326 26v296M368 26v296M410 26v296M452 26v296" stroke="#74CBD1" stroke-width="10"/></g>
      </g>
      <g fill="none" stroke="#fff"><rect x="40" y="26" width="440" height="296" stroke-width="16"/><path d="M260 26v296" stroke-width="10"/></g>
      <path d="M20 326h480v18H20z" fill="#fff"/><path d="M20 344h480v8H20z" fill="#B63C33"/>
      <g class="phone"><rect x="286" y="96" width="150" height="256" rx="20" fill="#2B1320"/><rect x="295" y="108" width="132" height="232" rx="10" fill="#7FD3E0"/>
        <path d="M295 262h132v68a10 10 0 0 1-10 10H305a10 10 0 0 1-10-10z" fill="#0E4F55"/>
        <path d="M393 128l3 60h-6z" fill="#E4584A"/><circle cx="393" cy="192" r="9" fill="#E4584A"/><path d="M389 200h8v30h-8z" fill="#fff"/><circle cx="393" cy="236" r="14" fill="#E4584A"/><path d="M386 248l-12 22h38l-12-22z" fill="#fff"/>
        <path d="M300 214h18v48h-18zM322 226h14v36h-14z" fill="#fff" opacity=".7"/>
        <svg x="297" y="232" width="100" height="108" viewBox="0 0 104 112">${Art.face('boy').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>
    </svg>`;
  },

  box: `<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M8 26l52-16 52 16v44L60 82 8 70z" fill="#D99A5B"/><path d="M60 40l52-14v44L60 82z" fill="#B97A3E"/><path d="M8 26l52 14 52-14-52-16z" fill="#EDB97C"/><path d="M34 18l52 14v12l-10 3V35L25 21z" fill="#fff" opacity=".6"/></svg>`,
  pen: `<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M18 66l8-20L88 8c6-3 14 8 9 13L38 60z" fill="#0E4F55"/><path d="M26 46l12 14-20 6z" fill="#FFE08A"/><path d="M82 12l12 14 4-3c4-5-4-17-11-14z" fill="#E4584A"/></svg>`,
};
