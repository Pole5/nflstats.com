// Game review: reads typed moves, then turns engine results into plain explanations. No page code here.
const Review = (() => {
  const NAME = {p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king'}, VALUE = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 100};
  const other = c => c === 'w' ? 'b' : 'w', side = c => c === 'w' ? 'White' : 'Black';
  const plain = s => s.replace(/[+#!?=]/g, '').replace(/0/g, 'O').replace(/e\.?p\.?$/i, '');

  /* ---- Reading moves ---- */
  function tokens(text) {
    return text.replace(/^\s*\[[^\]]*\]\s*$/gm, ' ').replace(/\{[^}]*\}/g, ' ').replace(/\([^()]*\)/g, ' ').replace(/\([^()]*\)/g, ' ').replace(/\$\d+/g, ' ')
      .replace(/[–—]/g, '-').replace(/\b(1-0|0-1|1\/2-1\/2|½-½)(?=\s|$)/g, ' ').replace(/\b\d+\s*(\.+|…|\))/g, ' ').split(/[\s,;|]+/)
      .map(t => t.replace(/^\.+|\.+$/g, '')).filter(t => t && t !== '*' && !/^\d+$/.test(t) && !/^[!?+#]+$/.test(t));
  }
  // All legal moves a token could mean, most likely first.
  function matches(game, token) {
    const t = plain(token), low = t.toLowerCase(), noX = s => s.replace(/[x:-]/gi, '');
    return game.moves({verbose: true}).map(m => {
      const san = plain(m.san), promo = m.promotion || '', piece = m.piece === 'p' ? '' : m.piece.toUpperCase();
      const forms = [san, piece + m.to, piece + m.from + m.to + promo, piece + m.from[0] + m.to + promo, piece + m.from[1] + m.to, m.from + m.to + promo.toUpperCase()];
      if (m.piece === 'p' && m.captured) forms.splice(1, 1); // "d5" must not mean exd5
      if (m.piece === 'p' && !m.captured) forms.splice(3, 1); // "bb4" is a bishop move, not b2-b4
      if (promo === 'q') forms.push(san.slice(0, -1), m.from + m.to);
      let rank = 9;
      if (t === san) rank = 0;
      else if (forms.some(f => noX(f) === noX(t))) rank = 1;
      else if (forms.some(f => noX(f).toLowerCase() === noX(low))) rank = (m.piece === 'p') === /^b[a-h]?x/.test(low) ? 2 : 3;
      return {san: m.san, rank, home: m.from[1] === (m.color === 'w' ? '1' : '8') ? 0 : 1};
    }).filter(x => x.rank < 9).sort((a, b) => a.rank - b.rank || a.home - b.home); // if two pieces fit, guess the undeveloped one
  }
  // Returns {moves} or {error, at, moves}. If a move could mean two things, it picks the reading that lets the rest of the game work.
  function parse(text) {
    const list = tokens(text), game = new Chess(); let best = [], budget = 20000;
    if (/\[\s*FEN\s/i.test(text)) return {moves: [], error: 'This game starts from a special position. Only games from the normal starting position can be reviewed.'};
    if (!list.length) return {moves: [], error: 'Type or paste some moves first.'};
    if (list.length > 400) return {moves: [], error: 'That is more than 200 moves. Paste one game at a time.'};
    const notes = [], line = [];
    const go = i => {
      if (line.length > best.length) best = line.slice();
      if (i === list.length) return true;
      if (--budget < 0) return false;
      for (const m of matches(game, list[i])) { game.move(m.san); line.push(m.san); if (go(i + 1)) return true; line.pop(); game.undo(); }
      return false;
    };
    if (go(0)) {
      const g = new Chess();
      line.forEach((san, i) => { const all = matches(g, list[i]), same = all.filter(x => x.rank === all[0].rank); if (same.length > 1 && all[0].rank) notes.push(`${label(i)}: “${list[i]}” could mean ${same.slice(0, 3).map(x => x.san).join(' or ')}. I used ${san}.`); g.move(san); });
      return {moves: line, notes};
    }
    const g = new Chess(); best.forEach(m => g.move(m)); const i = best.length;
    if (g.game_over()) return {moves: best, at: i, error: `The game is already over after ${label(i - 1)} ${best[i - 1]}, but there are more moves after it.`};
    const sq = (list[i].match(/[a-h][1-8]/gi) || []).pop()?.toLowerCase(), near = g.moves({verbose: true}).filter(m => m.to === sq).map(m => m.san).slice(0, 5);
    return {moves: best, at: i, error: `${label(i)}: “${list[i]}” isn’t a legal move for ${side(g.turn())} here.${near.length ? ` Moves to ${sq}: ${near.join(', ')}.` : ''} Check that move and the ones just before it.`};
  }
  const label = i => `Move ${Math.floor(i / 2) + 1}, ${i % 2 ? 'Black' : 'White'}`;

  /* ---- Looking at a position ---- */
  const at = (x, y) => x < 0 || x > 7 || y < 0 || y > 7 ? null : 'abcdefgh'[x] + (y + 1);
  const JUMP = {n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], k: [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]};
  const ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]], BISHOP = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  function reach(game, sq) {
    const p = game.get(sq), x = sq.charCodeAt(0) - 97, y = sq[1] - 1; if (!p) return [];
    if (p.type === 'p') return [-1, 1].map(d => at(x + d, y + (p.color === 'w' ? 1 : -1))).filter(Boolean);
    if (JUMP[p.type]) return JUMP[p.type].map(([a, b]) => at(x + a, y + b)).filter(Boolean);
    const out = [];
    for (const [a, b] of p.type === 'r' ? ROOK : p.type === 'b' ? BISHOP : [...ROOK, ...BISHOP]) for (let i = 1; i < 8; i++) { const s = at(x + a * i, y + b * i); if (!s) break; out.push(s); if (game.get(s)) break; }
    return out;
  }
  const squares = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) squares.push(at(x, y));
  const hitting = (game, sq, color) => squares.filter(s => game.get(s)?.color === color && reach(game, s).includes(sq));
  // Could the other side win material by taking on sq?
  function loose(game, sq) {
    const p = game.get(sq), foes = hitting(game, sq, other(p.color));
    return foes.length > 0 && (!hitting(game, sq, p.color).length || Math.min(...foes.map(s => VALUE[game.get(s).type])) < VALUE[p.type]);
  }
  const material = game => squares.reduce((t, s) => { const p = game.get(s); return !p || p.type === 'k' ? t : t + (p.color === 'w' ? 1 : -1) * VALUE[p.type]; }, 0);

  // What the side to move wins by capturing on sq, if both sides then recapture sensibly.
  function winnings(game, sq) {
    const p = game.get(sq); if (!p) return 0;
    const takers = game.moves({verbose: true}).filter(m => m.to === sq && m.captured && !m.flags.includes('e')).sort((a, b) => VALUE[a.piece] - VALUE[b.piece]);
    if (!takers.length) return 0;
    game.move(takers[0].san); const back = winnings(game, sq); game.undo();
    return Math.max(0, VALUE[p.type] - back);
  }
  // The piece a move gives up, if it is a real sacrifice: worth at least two pawns more than it took.
  function sacrifice(fen, m) {
    const a = new Chess(fen), b = new Chess(fen), me = m.color; b.move(m.san);
    const own = squares.filter(s => { const p = b.get(s); return p && p.color === me && !'pk'.includes(p.type); });
    const already = own.filter(s => s !== m.to && a.get(s) && loose(a, s)); // pieces already under attack count only if just one was, so it could have been saved
    const given = own.filter(s => s === m.to || !already.includes(s) || already.length === 1).map(s => ({sq: s, name: NAME[b.get(s).type], worth: winnings(b, s)})).sort((x, y) => y.worth - x.worth)[0];
    return given && given.worth - (m.captured ? VALUE[m.captured] : 0) >= 2 ? given : null;
  }

  // What a move does, as a phrase that follows "It ...". With strict, returns '' when there is nothing specific to say.
  function does(fen, san, previous, strict) {
    const a = new Chess(fen), b = new Chess(fen), m = b.move(san), me = m.color, out = [], early = +fen.split(' ')[5] <= 12, name = NAME[m.piece];
    if (b.in_checkmate()) return 'is checkmate';
    if (/^O-O/.test(san)) return 'castles, tucking the king away and bringing a rook into play' + (b.in_check() ? ', with check' : '');
    const fled = m.piece !== 'k' && loose(a, m.from) && !loose(b, m.to);
    if (m.flags.includes('e')) out.push('captures the pawn en passant');
    else if (m.captured) out.push(previous?.captured && previous.to === m.to ? `recaptures on ${m.to}` : `takes the ${NAME[m.captured]} on ${m.to}`);
    if (m.promotion) out.push(`promotes to a ${NAME[m.promotion]}`);
    if (a.in_check() && !m.captured) out.push(m.piece === 'k' ? 'moves the king out of check' : 'blocks the check');
    const mine = b.get(m.to).type, seen = m.piece === 'p' ? [] : reach(a, m.from), check = b.in_check();
    const hit = reach(b, m.to).filter(s => { const p = b.get(s); return p && p.color !== me && p.type !== 'k' && !seen.includes(s) && (VALUE[p.type] > VALUE[mine] || !hitting(b, s, other(me)).length); }).map(s => `${NAME[b.get(s).type]} on ${s}`);
    const direct = check && reach(b, m.to).some(s => b.get(s)?.type === 'k' && b.get(s).color !== me), safe = !loose(b, m.to);
    if (safe && direct && hit.length) out.push(`gives check and attacks the ${hit[0]} at the same time`);
    else { if (check) out.push(direct ? 'gives check' : 'uncovers a check from another piece'); if (safe && hit.length > 1) out.push(`attacks the ${hit[0]} and the ${hit[1]} at once`); else if (safe && hit.length) out.push(`attacks the ${hit[0]}`); }
    if (!m.captured && fled) out.push(`gets the ${name} away from an attack`);
    if (!out.length || (early && !m.captured && out.length < 2)) {
      if ('nb'.includes(m.piece) && m.from[1] === (me === 'w' ? '1' : '8') && m.to[1] !== m.from[1]) out.push(`develops the ${name}`);
      else if (m.piece === 'p' && ['d4', 'e4', 'd5', 'e5'].includes(m.to) && +fen.split(' ')[5] <= 12) out.push('takes space in the centre');
      else if (m.piece === 'q' && +fen.split(' ')[5] <= 5) out.push('brings the queen out early, where she can be chased');
      else if (m.piece === 'k' && /[KQ]/.test(fen.split(' ')[2].replace(me === 'w' ? /[kq]/g : /[KQ]/g, '').toUpperCase())) out.push(out.length ? 'gives up the right to castle' : 'moves the king and gives up the right to castle');
    }
    if (!out.length) {
      const file = squares.filter(s => s[0] === m.to[0]).map(s => b.get(s)).filter(p => p?.type === 'p');
      const helped = squares.filter(s => s !== m.to && b.get(s)?.color === me && b.get(s).type !== 'k' && loose(a, s) && !loose(b, s))[0];
      if (helped) out.push(`protects the ${NAME[b.get(helped).type]} on ${helped}`);
      else if (m.piece === 'r' && m.from[0] !== m.to[0] && !file.length) out.push(`puts the rook on the open ${m.to[0]}-file`);
      else if (m.piece === 'p' && (me === 'w' ? +m.to[1] >= 6 : +m.to[1] <= 3)) out.push('pushes the pawn closer to promotion');
      else {
        const press = m.piece === 'p' || m.piece === 'k' ? null : reach(b, m.to).find(s => { const p = b.get(s); return p && p.color !== me && !'pk'.includes(p.type) && !seen.includes(s); });
        const covers = m.piece === 'p' ? reach(b, m.to) : [];
        if (press) out.push(`puts pressure on the ${NAME[b.get(press).type]} on ${press}`);
        else if (strict) return '';
        else out.push(m.piece === 'p' ? `is a quiet pawn move that covers ${covers.join(' and ')}` : `moves the ${name} to ${m.to}`);
      }
    }
    return out.slice(0, 2).join(' and ');
  }

  /* ---- Judging moves. Scores are from White's side: {cp} or {mate} ---- */
  const value = e => e.over ? e.over === 'draw' ? 0 : e.over === 'w' ? 10000 : -10000 : e.mate != null ? (e.mate > 0 ? 10000 - e.mate : -10000 - e.mate) : e.cp;
  const chance = e => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, value(e))))) - 1);
  const show = e => e.over ? e.over === 'draw' ? 'Draw' : 'Checkmate' : e.mate != null ? `${side(e.mate > 0 ? 'w' : 'b')} mates in ${Math.abs(e.mate)}` : (e.cp >= 5 ? '+' : e.cp <= -5 ? '−' : '') + Math.abs(e.cp / 100).toFixed(1);
  const standing = e => { const v = value(e), a = Math.abs(v), who = side(v > 0 ? 'w' : 'b'); return e.over ? show(e) : e.mate != null ? show(e) : a < 40 ? 'The game is about even' : a < 120 ? `${who} is a little better` : a < 300 ? `${who} is clearly better` : `${who} is winning`; };
  const lower = s => s.replace(/^The game is/, 'the game would be').replace(/^(White|Black) is/, '$1 would be').replace(/^(White|Black) mates/, '$1 would mate');
  const sanLine = (fen, uci, n) => { const g = new Chess(fen), out = []; for (const u of uci.slice(0, n)) { const m = g.move({from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4]}); if (!m) break; out.push(m); } return {moves: out, game: g}; };
  const numbered = (moves, fen) => { let n = +fen.split(' ')[5], w = fen.split(' ')[1] === 'w'; return moves.map((m, i) => { const t = w ? `${n}. ${m.san}` : i ? m.san : `${n}...${m.san}`; if (!w) n++; w = !w; return t; }).join(' '); };
  const amount = n => n >= 8 ? 'about a queen' : n >= 5 ? 'about a rook' : n >= 3 ? 'about a piece' : n === 2 ? 'two pawns’ worth' : 'a pawn';

  function known(moves, i) { // the site's own note, while the game follows one of its openings
    const so = moves.slice(0, i + 1).join(' ') + ' ', all = OPENINGS.filter(o => (o.line + ' ').startsWith(so));
    return all.length ? {name: all.length === 1 ? all[0].name : null, text: `${all[0].notes[i]} ${OPENING_HELP[all[0].id].why[i]}`} : null;
  }

  // evals[i] is the engine's view after i moves: {cp|mate|over, pv}
  function judge(moves, evals) {
    const g = new Chess(); let previous = null;
    return moves.map((san, i) => {
      const fen = g.fen(), me = g.turn(), before = evals[i], after = evals[i + 1], legal = g.moves().length, m = g.move(san), played = m.from + m.to + (m.promotion || '');
      const sign = me === 'w' ? 1 : -1, drop = Math.max(0, sign * (chance(before) - chance(after))), top = before.pv?.[0] === played || g.in_checkmate(), loss = top ? 0 : drop;
      const book = known(moves, i), foe = side(other(me)), next = g.fen();
      const walks = !top && after.mate != null && sign * after.mate < 0 && Math.abs(after.mate) <= 3 && !(before.mate != null && sign * before.mate < 0);
      const mine = e => sign > 0 ? chance(e) : 100 - chance(e), second = before.next;
      // Brilliant: a sound sacrifice that leaves you better, when the game wasn't already won without it
      const gift = legal > 1 && loss < 2 && second && mine(after) >= 55 && mine(top ? second : before) < 92 ? sacrifice(fen, m) : null;
      // Great: the only good move. Any other would have been at least a mistake. Plain recaptures don't count.
      const only = legal > 1 && top && second && mine(before) - mine(second) >= 10 && mine(after) >= 25 && !(m.captured && previous?.captured && previous.to === m.to);
      const kind = g.in_checkmate() ? 'Checkmate' : legal === 1 ? 'Forced' : gift ? 'Brilliant' : book && loss < 10 ? 'Book' : only ? 'Great' : top ? 'Best' : loss < 5 && !walks ? 'Good' : loss < 10 && !walks ? 'Inaccuracy' : loss < 15 ? 'Mistake' : 'Blunder';
      const bad = ['Inaccuracy', 'Mistake', 'Blunder'].includes(kind), why = (f, s, p) => { if (/^O-O/.test(s)) return ', getting the king safe'; const d = does(f, s, p, true); return d ? `, which ${d}` : ''; }, text = [], act = does(fen, san, previous);
      text.push(book && kind === 'Book' ? book.text : `${san} ${act}.`);
      const lead = !top && before.pv?.length ? sanLine(fen, before.pv, 5) : null, best = lead?.moves[0];
      const hadMate = before.mate != null && sign * before.mate > 0, hasMate = after.mate != null && sign * after.mate > 0;
      if (kind === 'Forced') text.push('It was the only legal move.');
      if (kind === 'Brilliant') {
        const reply = after.pv?.length ? sanLine(next, after.pv, 6) : null, took = reply?.moves[0]?.to === gift.sq;
        text.push(gift.sq === m.to ? `It’s a sacrifice: it gives up the ${gift.name}.` : `It’s a sacrifice: it leaves the ${gift.name} on ${gift.sq} free to take.`);
        if (reply) text.push(took ? `If ${foe} takes it, the game could go ${numbered(reply.moves, next)}.` : `${foe} does better not to take it. The engine expects ${numbered(reply.moves.slice(0, 4), next)}.`);
        text.push(after.mate != null ? `${side(me)} has a forced checkmate.` : mine(after) >= 75 ? `${side(me)} is winning after it.` : `${side(me)} comes out ahead.`);
      }
      if (kind === 'Great') { const o = sanLine(fen, second.pv, 1).moves[0]; text.push(`It was the only good move here.${o ? ` The next best, ${o.san}, would have been much worse: ${lower(standing(second))}.` : ''}`); }
      if (kind === 'Best') text.push(['The engine agrees: this is its first choice.', 'It’s the best move here.', 'Exactly what the engine would play.'][i % 3]);
      if (kind === 'Good') text.push(best && loss > 1 ? `A sound choice. ${best.san}${why(fen, best.san, previous)}${why(fen, best.san, previous) ? ',' : ''} was slightly more precise.` : 'A sound choice, about as good as the engine’s own.');
      if (bad) {
        const reply = after.pv?.length ? sanLine(next, after.pv, 6) : null, r = reply?.moves[0];
        if (after.over === 'draw') text.push('But it ends the game in a draw.');
        else if (after.mate != null && sign * after.mate < 0) text.push(Math.abs(after.mate) === 1 && r ? `But it lets ${foe} give checkmate at once with ${r.san}.` : `But it lets ${foe} force checkmate in ${Math.abs(after.mate)}${r ? `, starting with ${r.san}` : ''}.`);
        else if (r) {
          const point = why(next, r.san, m); text.push(point ? `But it allows ${r.san}${point}.` : `It gives ${foe} an easier game: the engine would answer with ${r.san}.`);
          // settle the line on a quiet move, so half-finished trades don't count
          let n = reply.moves.length; while (n && reply.moves[n - 1].captured && n === reply.moves.length && reply.moves.length === 6) n -= 1;
          const end = new Chess(next); reply.moves.slice(0, n).forEach(x => end.move(x.san));
          const gone = Math.round(sign * (material(new Chess(fen)) - material(end)));
          if (gone > 0 && n > 1) text.push(`After ${numbered(reply.moves.slice(0, n), next)}, you are down ${amount(gone)} compared with before.`.replace('you are', `${side(me)} is`));
          else if (n > 2) text.push(`The game could go on ${numbered(reply.moves.slice(0, 4), next)}.`);
        }
        if (hadMate && !hasMate) text.push(`There was a forced checkmate in ${Math.abs(before.mate)}: ${numbered(lead.moves, fen)}.`);
        else if (best) text.push(`Better was ${best.san}${why(fen, best.san, previous)}. A likely follow-up is ${numbered(lead.moves, fen)}.`);
      }
      previous = m;
      return {san, kind, bad, loss, side: me, text: text.join(' '), standing: standing(after), score: show(after), best: bad && best ? best.from + best.to : null, opening: book?.name};
    });
  }
  function summary(rows, color) {
    const mine = rows.filter(r => r.side === color), n = k => mine.filter(r => r.kind === k).length;
    const accuracy = mine.length ? Math.round(mine.reduce((t, r) => t + Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * r.loss) - 3.1669)), 0) / mine.length) : null;
    return {accuracy, brilliant: n('Brilliant'), great: n('Great'), good: mine.length - n('Brilliant') - n('Great') - n('Inaccuracy') - n('Mistake') - n('Blunder'), inaccuracies: n('Inaccuracy'), mistakes: n('Mistake'), blunders: n('Blunder')};
  }
  function tips(rows, color) {
    const mine = rows.map((r, i) => ({...r, move: Math.floor(i / 2) + 1})).filter(r => r.side === color), out = [], total = mine.reduce((t, r) => t + r.loss, 0);
    const part = (a, b) => mine.filter(r => r.move >= a && r.move <= b).reduce((t, r) => t + r.loss, 0);
    const often = total / Math.max(1, mine.length) > 2; if (often) { const p = [['the opening (moves 1 to 10)', part(1, 10), 'The Openings pages will help most.'], ['the middlegame (moves 11 to 30)', part(11, 30), 'Try the puzzles: look for checks, captures and threats on every move.'], ['the endgame (after move 30)', part(31, 999), 'Try the Endgames lessons.']].sort((a, b) => b[1] - a[1])[0]; if (p[1] > total / 2) out.push(`Most of the ground was lost in ${p[0]}. ${p[2]}`); }
    if (mine.length >= 15 && !mine.some(r => /^O-O/.test(r.san))) out.push(`${side(color)} never castled. Getting the king safe in the first ten moves avoids a lot of trouble.`);
    const q = mine.slice(0, 5).filter(r => /^Q/.test(r.san)).length; if (q > 1) out.push('The queen moved more than once in the first five moves. Bring out knights and bishops first.');
    if (!out.length) out.push(often ? 'The mistakes were spread through the game. Before each move, ask what your opponent is threatening.' : 'Very few errors here. Look at the moves marked Good to see the finer points.');
    return out;
  }
  return {parse, judge, summary, tips, does};
})();
