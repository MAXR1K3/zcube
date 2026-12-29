// 三套小样共用的：真实商品、筛选、购物车件数、把商品图按实物边缘对齐。样子各写各的，不放在这里。
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const BY = Object.fromEntries(GOODS.map((g) => [g.id, g]));
const CAT = { all: '全部', cubes: '魔方', puzzles: '华容道', mats: '桌垫', gifts: '礼盒', toys: '益智玩具', accessories: '配件' };
// 三套用同一个先后：照片最好、样子差别大的放前面，其余照现在商店的顺序
const LEAD = ['void-3x3', 'mirror-s', 'mahjong-cube', 'alloy-3x3', 'carbon-megaminx', 'ivy-cube', 'legend-metallic', 'micro-3x3', 'magnetic-pyramid', 'magnetic-number-puzzle', 'qiyi-timer', 'cube-stand', 'mini-keychains', 'snake-24', 'weilong-v11', 'gan-356m', 'meilong-4x4', 'christmas-tree-cube', 'moyu-tripod', 'meilong-pyramid', 'moyu-mat', 'legend-frosted', 'meilong-2x2'];
const at = (g) => { const i = LEAD.indexOf(g.id); return i < 0 ? 99 : i; };
const STOCK = GOODS.filter((g) => !g.m).map((g, i) => [g, i]).sort((a, b) => at(a[0]) - at(b[0]) || (a[0].p == null) - (b[0].p == null) || a[1] - b[1]).map((x) => x[0]);
const MADE = ['custom-cube', 'gift-cube', 'custom-puzzle', 'custom-mat', 'custom-keychain', 'custom-penholder', 'metal-engraving'].map((i) => BY[i]);
const lows = (g) => (g.o || []).map((o) => o[1]).filter((x) => x != null);
const low = (g) => { const l = lows(g); return l.length ? Math.min(...l) : g.p; };
const from = (g) => g.m || new Set(lows(g)).size > 1;
const rm = (v) => 'RM' + v.toFixed(2);
const price = (g) => { const v = low(g); return v == null ? '价格待定' : (from(g) ? '起价 ' : '') + rm(v); };
const FACET = { show: ['做法', { any: '都看', custom: '定制', stock: '现货' }], n: ['阶数', { any: '所有阶数', '2 ': '二阶', '3 ': '三阶', big: '四阶起', shape: '异形' }], mag: ['磁力', { any: '有磁和无磁', yes: '有磁', no: '无磁' }], sort: ['排序', { top: '推荐排序', up: '价格从低到高', down: '价格从高到低' }] };
const NONE = { show: 'any', n: 'any', mag: 'any', sort: 'top' };
const fits = (g, k) => {
  const f = g.f || {}, l = f.layers || [];
  if (k.show !== 'any' && (k.show === 'custom') !== !!g.m) return false;
  if (k.n !== 'any' && !(k.n === 'shape' ? f.shape : k.n === 'big' ? l.some((x) => x > 3) : l.includes(+k.n))) return false;
  return k.mag === 'any' || f.magnetic === (k.mag === 'yes');
};
const shelf = (cat, k = NONE, all = [...MADE, ...STOCK]) => {
  const l = all.filter((g) => (cat === 'all' || g.cat === cat) && fits(g, k));
  return k.sort === 'top' ? l : l.map((g, i) => [g, i]).sort((a, b) => { const x = low(a[0]), y = low(b[0]); return x == null || y == null ? (x == null) - (y == null) : (k.sort === 'up' ? x - y : y - x) || a[1] - b[1]; }).map((x) => x[0]);
};
const picked = (k) => ['show', 'n', 'mag'].filter((x) => k[x] !== 'any').length;
// 商品图都是方图、四周留白不一样。这里按实物的边对齐：同样的占比、站在同一条地平线上
const flat = (n) => PIC[n]?.o && !n.startsWith('zodiac'); // 带场景的照片：铺满一格，不抠
const obj = (name, o = {}) => `<span class="obj ${o.c || ''} ${flat(name) ? 'cov' : PIC[name]?.o ? 'mul' : ''}" data-p="${name}" data-w="${o.w || .8}" data-h="${o.h || .8}" data-y="${o.y || .9}" data-x="${o.x || .5}"><img src="p/${name}.webp" alt="" loading="${o.now ? 'eager' : 'lazy'}" decoding="async"></span>`;
const place = (root = document) => $$('.obj', root).forEach((e) => {
  const W = e.clientWidth, H = e.clientHeight, i = PIC[e.dataset.p], d = e.dataset, im = e.firstElementChild; if (!W || !i) return;
  if (flat(d.p)) { im.style.cssText = 'width:100%;height:100%;left:0;top:0;object-fit:cover'; return; }
  const [a, b, c, f] = i.b, S = Math.min(W * d.w / (c - a), H * d.h * i.ar / (f - b));
  im.style.cssText = `width:${S}px;left:${W * d.x - S * (a + c) / 2}px;top:${H * d.y - S * f / i.ar}px`;
});
const CART = { n: 0, on: [], add(n = 1) { this.n += n; this.on.forEach((f) => f(this.n)); } };
const STATUS = `<div class="status" aria-hidden="true"><span>9:41</span><svg viewBox="0 0 72 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/><path d="M31.5 2.4c2.3 0 4.4.9 6 2.4l1.1-1.2A10.3 10.3 0 0 0 31.5.7c-2.7 0-5.2 1.1-7.1 2.900l1.1 1.200a8.7 8.7 0 0 1 6-2.400Zm0 3.700c1.3 0 2.5.5 3.5 1.300l1.1-1.200a6.7 6.7 0 0 0-9.2 0L28 7.400c1-.800 2.2-1.3 3.5-1.300Zm0 3.500L29.6 11.700a2.7 2.7 0 0 0 3.8 0l-1.9-2.100Z"/><rect x="45.5" y=".5" width="22" height="11" rx="3.3" fill="none" stroke="currentColor" opacity=".45"/><rect x="47.2" y="2.2" width="18.6" height="7.6" rx="1.9"/><path d="M69 4v4c.9-.300 1.5-1.1 1.5-2s-.6-1.7-1.5-2Z" opacity=".5"/></svg></div>`;
// 和现在 App 同一套图标的画法；tile 是那一块贴片
const ICON = {
  shop: ['M6 6H42V42H6ZM24 6V42M6 24H42', [28.2, 28.2, 9.6, 9.6, 'b']], orders: ['M9 4.5H39V44L33 39.5L27 44L21 39.5L15 44L9 39.5ZM27 16H32.5M15.5 28.5H32.5', [15, 11.5, 8.5, 8.5, 'r']],
  make: ['M24 4.5L41 14.2V33.8L24 43.5L7 33.8V14.2ZM7 14.2L24 24L41 14.2M24 24V43.5', 0], cart: ['M16.5 18V12.5a7.5 7.5 0 0 1 15 0V18M7 18H41V44H7Z', [17.5, 25.5, 13, 11, 'g']],
  me: ['M6 45V39C6 32 11 28 18 28H30C37 28 42 32 42 39V45M16.5 5H31.5V20H16.5Z', [16.5, 5, 15, 15, 'o']], search: ['M31.5 31.5L44 44M35.6 20.800A14.8 14.8 0 1 1 6 20.800A14.8 14.8 0 0 1 35.6 20.800Z', [15.5, 15.5, 10.5, 10.5, 'y']],
  bell: ['M10.5 35V21.5a13.5 13.5 0 0 1 27 0V35M5 35H43', [19.3, 38.6, 9.4, 6.4, 'r']], chat: ['M6 8H42V34H24L13 43V34H6Z', [20, 17, 8, 8, 'b']],
  sift: ['M3 14H12M24 14H45M3 34H25M37 34H45M13 9H23V19H13ZM26 29H36V39H26Z'], back: ['M30 7L13 24L30 41'], x: ['M9 9L39 39M39 9L9 39'], plus: ['M24 7V41M7 24H41'], ok: ['M8 25L19 36L41 12']
};
const icon = (n, s = 26, w = 3.4, tile = true, hue) => { const g = ICON[n]; return `<svg class="i" width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="${w}" aria-hidden="true"><path d="${g[0]}"/>${n === 'make' && tile ? `<path class="t" d="M24 8.9L33.3 14.2L24 19.5L14.7 14.200Z" fill="${hue || HUE.y}" stroke="none"/>` : ''}${g.slice(1).filter((q) => q && tile).map((q) => `<rect class="t" x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[3]}" rx="1.8" fill="${hue || HUE[q[4]]}" stroke="none"/>`).join('')}</svg>`; };
const TABS = [['shop', '商店'], ['orders', '订单'], ['make', '定制'], ['cart', '购物车'], ['me', '我的']];
const anim = (el, k, ms, ease = 'cubic-bezier(.2,.8,.2,1)', o = {}) => el.animate(k, { duration: CALM ? 1 : ms, easing: ease, fill: 'both', ...o });
const wait = (ms) => new Promise((r) => setTimeout(r, CALM ? 1 : ms));
// 小样里没做的键：不假装能去，说一声
let tipT; const tip = (s) => { let e = $('#tip'); if (!e) { e = document.createElement('div'); e.id = 'tip'; e.setAttribute('role', 'status'); $('#app').append(e); } e.textContent = s; e.className = 'on'; clearTimeout(tipT); tipT = setTimeout(() => { e.className = ''; }, 1600); };
document.head.insertAdjacentHTML('beforeend', '<style>#tip{position:absolute;left:50%;top:104px;transform:translate(-50%,-12px);opacity:0;z-index:200;background:#141729;color:#fff;font-size:14px;padding:9px 14px;border-radius:8px;white-space:nowrap;transition:.22s;pointer-events:none}#tip.on{opacity:1;transform:translate(-50%,0)}</style>');
document.addEventListener('click', (e) => { const b = e.target.closest('[data-tip]'); if (b) tip(b.dataset.tip || '这一屏这次没做'); });
addEventListener('resize', () => place());
