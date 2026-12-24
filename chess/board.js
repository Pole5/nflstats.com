// A small chess board: click, drag or use the keyboard to move.
const PIECE_NAMES = {k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'};
const pieceSvg = code => `<svg viewBox="0 0 45 45" aria-hidden="true">${PIECES[code]}</svg>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)');

class Board {
  // onMove(san) decides what happens. The board never changes the position by itself.
  constructor(el, onMove = () => {}) {
    this.el = el; this.onMove = onMove; this.flip = false; this.sel = null; this.focus = 'e2';
    el.classList.add('board'); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Chess board');
    el.addEventListener('pointerdown', e => this.down(e));
    el.addEventListener('click', e => this.click(e));
    el.addEventListener('keydown', e => this.key(e));
  }
  // o: side ('w', 'b' or null) that may move, last {from,to}, arrows 'e2e4 ...', hl 'e4 ...', animate
  set(fen, o = {}) {
    this.game = new Chess(fen); this.o = o; this.sel = null;
    this.legal = o.side && this.game.turn() === o.side ? this.game.moves({verbose: true}) : [];
    this.draw();
    if (o.animate && o.last && !calm.matches) {
      const svg = this.sq(o.last.to).querySelector('svg'), a = this.xy(o.last.from), b = this.xy(o.last.to);
      if (svg) { svg.parentNode.style.zIndex = 2;
        svg.animate([{transform: `translate(${(a[0]-b[0])*106.4}%,${(a[1]-b[1])*106.4}%)`}, {transform: 'none'}], {duration: 190, easing: 'ease-out'}).onfinish = () => svg.parentNode && (svg.parentNode.style.zIndex = ''); }
    }
  }
  xy(s) { const x = s.charCodeAt(0) - 97, y = 8 - s[1]; return this.flip ? [7 - x, 7 - y] : [x, y]; }
  name(x, y) { return this.flip ? 'abcdefgh'[7 - x] + (y + 1) : 'abcdefgh'[x] + (8 - y); }
  sq(s) { return this.el.querySelector(`[data-s="${s}"]`); }
  draw() {
    const {last, arrows = '', hl = ''} = this.o, marks = hl.split(' '), had = this.el.contains(document.activeElement);
    const targets = this.sel ? this.legal.filter(m => m.from === this.sel) : [], turn = this.game.turn(), chk = this.game.in_check();
    let h = '';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const s = this.name(x, y), p = this.game.get(s), t = targets.find(m => m.to === s), c = ['sq'];
      if ((x + y) % 2) c.push('d');
      if (last && (last.from === s || last.to === s)) c.push('last');
      if (marks.includes(s)) c.push('hl');
      if (chk && p && p.type === 'k' && p.color === turn) c.push('chk');
      if (this.sel === s) c.push('sel');
      if (t) c.push('dot', p ? 'full' : 'empty');
      if (this.legal.some(m => m.from === s)) c.push('can');
      h += `<button type="button" class="${c.join(' ')}" data-s="${s}" tabindex="${s === this.focus ? 0 : -1}" aria-label="${s}${p ? `, ${p.color === 'w' ? 'white' : 'black'} ${PIECE_NAMES[p.type]}` : ''}${t ? ', can move here' : ''}">${p ? pieceSvg(p.color + p.type) : ''}${y === 7 ? `<i class="f">${s[0]}</i>` : ''}${x === 0 ? `<i class="r">${s[1]}</i>` : ''}</button>`;
    }
    this.el.innerHTML = h + this.arrowSvg(arrows);
    if (had) this.sq(this.focus).focus({preventScroll: true});
  }
  arrowSvg(list) {
    if (!list) return '';
    return `<svg class="arrows" viewBox="0 0 8 8" aria-hidden="true">${list.split(' ').map(a => {
      const [x1, y1] = this.xy(a.slice(0, 2)).map(v => v + .5), [x2, y2] = this.xy(a.slice(2, 4)).map(v => v + .5);
      const L = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / L, v = (y2 - y1) / L, bx = x2 - u * .38, by = y2 - v * .38;
      return `<path d="M${x1 + u * .3} ${y1 + v * .3}L${bx} ${by}" stroke="#0f62c4" stroke-width=".16"/><path d="M${x2} ${y2}L${bx - v * .24} ${by + u * .24}L${bx + v * .24} ${by - u * .24}Z" fill="#0f62c4"/>`;
    }).join('')}</svg>`;
  }
  pick(s) {
    this.focus = s;
    if (this.sel && this.sel !== s && this.legal.some(m => m.from === this.sel && m.to === s)) return this.go(this.sel, s);
    this.sel = this.sel !== s && this.legal.some(m => m.from === s) ? s : null;
    this.draw();
  }
  go(from, to) {
    const found = this.legal.filter(m => m.from === from && m.to === to);
    if (found.length < 2) return found[0] && this.onMove(found[0].san);
    const box = document.createElement('div'); box.className = 'promo';
    box.innerHTML = ['q', 'r', 'b', 'n'].map(p => `<button type="button" data-p="${p}" aria-label="Promote to ${PIECE_NAMES[p]}">${pieceSvg(found[0].color + p)}</button>`).join('');
    box.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-p]');
      if (b) this.onMove(found.find(m => m.promotion === b.dataset.p).san); else { this.sel = null; this.draw(); } });
    this.el.append(box); box.firstChild.focus();
  }
  click(e) {
    if (this.skip) { this.skip = false; return; }
    const b = e.target.closest('.sq'); if (b) this.pick(b.dataset.s);
  }
  key(e) {
    const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key];
    if (!d || !e.target.matches('.sq')) return;
    e.preventDefault(); e.stopPropagation();
    const [x, y] = this.xy(this.focus), n = this.name(Math.min(7, Math.max(0, x + d[0])), Math.min(7, Math.max(0, y + d[1])));
    this.sq(this.focus).tabIndex = -1; this.focus = n; this.sq(n).tabIndex = 0; this.sq(n).focus();
  }
  // Dragging is for the mouse and pen. On touch screens a tap selects, so the page can still scroll.
  down(e) {
    this.skip = false;
    const b = e.target.closest('.sq'); if (!b || e.button || e.pointerType === 'touch') return;
    const from = b.dataset.s; if (!this.legal.some(m => m.from === from)) return;
    let ghost = null; const x0 = e.clientX, y0 = e.clientY, w = b.offsetWidth;
    const move = ev => {
      if (!ghost) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return;
        this.sel = from; this.draw(); const svg = this.sq(from).querySelector('svg');
        ghost = svg.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = ghost.style.height = w + 'px'; svg.style.opacity = .3; document.body.append(ghost);
      }
      ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
    };
    const stop = ev => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop);
      if (!ghost) return;
      ghost.remove(); this.skip = true; setTimeout(() => this.skip = false);
      const hit = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.sq'), to = hit && this.el.contains(hit) ? hit.dataset.s : null;
      if (ev.type === 'pointerup' && to && this.legal.some(m => m.from === from && m.to === to)) { this.draw(); this.go(from, to); }
      else { this.sel = null; this.draw(); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  }
}

// A still picture of a position, for lists.
function miniBoard(fen, flip) {
  const g = new Chess(fen); let s = '<rect width="360" height="360" fill="#f3dcae"/>';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    if ((x + y) % 2) s += `<rect x="${x * 45}" y="${y * 45}" width="45" height="45" fill="#b0614c"/>`;
    const p = g.get(flip ? 'abcdefgh'[7 - x] + (y + 1) : 'abcdefgh'[x] + (8 - y));
    if (p) s += `<g transform="translate(${x * 45} ${y * 45})">${PIECES[p.color + p.type]}</g>`;
  }
  return `<svg class="mini" viewBox="0 0 360 360" aria-hidden="true">${s}</svg>`;
}
