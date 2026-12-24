{
const main = document.getElementById('main');
const $ = (s, r = main) => r.querySelector(s);
const byId = (list, id) => list.find(x => x.id === id);
const LEVEL = {1: 'Easy', 2: 'Medium', 3: 'Hard'};

/* Progress, kept in this browser */
let saved = {};
try { saved = JSON.parse(localStorage.getItem('chess-progress')) || {}; } catch {}
const isDone = (kind, id) => !!saved[kind]?.[id];
const markDone = (kind, id) => { (saved[kind] ??= {})[id] = 1; try { localStorage.setItem('chess-progress', JSON.stringify(saved)); } catch {} };
const countDone = (kind, list) => list.filter(x => isDone(kind, x.id)).length;
const tag = (kind, id) => isDone(kind, id) ? '<em>Done</em>' : '';

/* Timers from one page must not run on the next */
let timers = [];
const later = (f, ms) => timers.push(setTimeout(f, ms));
let keys = null;

const fenAfter = (line, n = Infinity, start) => { const g = start ? new Chess(start) : new Chess(); line.split(' ').slice(0, n).forEach(m => g.move(m.split('|')[0])); return g.fen(); };
const say = (text, kind = '') => { const m = $('.msg'); m.textContent = text; m.className = 'msg ' + kind; };
const sideName = c => c === 'w' ? 'White' : 'Black';

/* Plays a line with the reader: they find their side's moves, the page answers.
   o: fen, line, side, done(), step(ply) */
function runLine(board, o) {
  const game = new Chess(o.fen), line = o.line.split(' '); let ply = 0, last = o.last, over = false;
  const show = (animate, extra = {}) => board.set(game.fen(), {side: over || game.turn() !== o.side ? null : o.side, last, animate, ...(ply ? {} : {arrows: o.arrows, hl: o.hl}), ...extra});
  const play = san => {
    last = game.move(san); ply++; over = ply >= line.length || game.game_over(); show(true); o.step?.(ply);
    if (over) return o.done();
    if (game.turn() !== o.side) later(() => play(line[ply].split('|')[0]), 550);
  };
  const mine = () => !over && game.turn() === o.side;
  board.onMove = san => {
    if (!mine()) return;
    const mates = san.endsWith('#') && o.anyMate;
    if (line[ply].split('|').includes(san) || mates) { say('Yes.', 'good'); if (mates) line.length = ply + 1; play(san); }
    else { show(false); say(`${san} is legal, but it isn’t the move here. ${o.clue ? 'Clue: ' + o.clue(ply) : 'Try again.'}`, 'bad');
      if (!calm.matches) { board.el.classList.remove('shake'); void board.el.offsetWidth; board.el.classList.add('shake'); } }
  };
  show(false);
  if (!mine()) later(() => play(line[0].split('|')[0]), 600);
  // Hints get stronger each time: which kind of piece and why, then the piece itself, then the square.
  let asked = 0, askedAt = -1;
  return {
    hint(idea) {
      if (!mine()) return;
      if (askedAt !== ply) { asked = 0; askedAt = ply; }
      const m = new Chess(game.fen()).move(line[ply].split('|')[0]), castle = /^O-O/.test(m.san), piece = PIECE_NAMES[m.piece];
      if (++asked === 1) { say(`Hint 1 of 3: ${castle ? 'get your king safe' : `move a ${piece}`}.${idea ? ' ' + idea(ply) : ''}`); show(false); }
      else if (asked === 2) { say(`Hint 2 of 3: move the ${castle ? 'king' : piece} on ${m.from}.`); show(false, {hl: m.from, arrows: ''}); }
      else { say(`Hint 3 of 3: ${castle ? 'castle' : `${piece} from ${m.from} to ${m.to}`}.`); show(false, {hl: m.from, arrows: m.from + m.to}); }
    },
    point() { if (mine()) { const m = new Chess(game.fen()).move(line[ply].split('|')[0]); show(false, {hl: m.from, arrows: ''}); } },
    reveal() { if (mine()) { const m = line[ply].split('|')[0]; say(`The move is ${m}.`); play(m); } }
  };
}

/* ---------- Home ---------- */
function home() {
  const now = new Date(), day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5), p = PUZZLES[day % PUZZLES.length], side = p.fen.split(' ')[1];
  const next = LESSONS.find(l => !isDone('lessons', l.id)) || LESSONS[0], started = countDone('lessons', LESSONS);
  const tally = [['lessons', 'Lessons', LESSONS], ['openings', 'Openings', OPENINGS], ['puzzles', 'Puzzles', PUZZLES], ['games', 'Games', [...GAMES, ...SITUATIONS]]];
  main.innerHTML = `
  <section class="band rose"><div class="play"><div class="b"></div><div class="side">
    <h1>Learn chess by moving the pieces</h1>
    <p>Lessons from beginner to master, openings you can practise with hints, puzzles, and the big moments from famous games.</p>
    <p class="task">Today’s puzzle: ${sideName(side)} to move. ${p.theme === 'Checkmate' ? 'Find the checkmate.' : 'Find the best move.'}</p>
    <p class="msg" role="status">Click or drag a piece to play.</p>
    <div class="row"><a class="btn main" href="#lesson-${next.id}">${started ? 'Continue' : 'Start'}: ${next.name}</a><button class="btn hint" type="button">Hint</button><a class="btn" href="#play">Play the computer</a><a class="btn" href="#review">Review my game</a></div>
  </div></div></section>
  <section class="band tint"><div class="tally">${tally.map(([k, n, l]) => { const d = countDone(k, l); return `<a href="#${k}"><strong>${d} of ${l.length}</strong><div><i style="width:${d / l.length * 100}%"></i></div>${n} done</a>`; }).join('')}</div></section>
  <section class="band"><div class="head"><h2>Your first six lessons</h2><p class="soft">New to the game? Go in order. Each takes a few minutes.</p></div>${lessonRows(LESSONS.slice(0, 6))}<p style="margin-top:22px"><a class="btn" href="#lessons">See all ${LESSONS.length} lessons</a> <a class="btn" href="#lessons-advanced">Advanced</a> <a class="btn" href="#lessons-master">Master</a></p></section>
  <section class="band rose"><div class="head"><h2>Three openings to start with</h2><p class="soft">Pick one for White and one for Black, then stick with them for a while.</p></div><div class="cards">${['italian', 'london', 'caro-kann'].map(i => openingCard(byId(OPENINGS, i))).join('')}</div></section>
  <section class="band"><div class="head"><h2>What would you play?</h2><p class="soft">Positions that come up all the time, and ones that made history.</p></div>${gameRows([...SITUATIONS.slice(0, 3).map(s => [s, 1]), ...GAMES.slice(0, 3).map(g => [g, 0])])}</section>`;
  const b = new Board($('.b')); b.flip = side === 'b';
  const r = runLine(b, {fen: p.fen, line: p.line, side, anyMate: true, done() { markDone('puzzles', p.id); say(p.why, 'good'); $('.hint').disabled = true; }});
  $('.hint').onclick = () => { say(p.hint); r.point(); };
}

/* ---------- Lessons ---------- */
const lessonRows = list => `<div class="rows">${list.map(l => `<a href="#lesson-${l.id}"><b>${l.name}</b>${tag('lessons', l.id)}<span>${l.about}</span></a>`).join('')}</div>`;
const groups = (list, key, rows) => [...new Set(list.map(x => x[key]))].map(g => `<div class="grp" id="level-${g.toLowerCase()}"><h2>${g}</h2>${rows(list.filter(x => x[key] === g))}</div>`).join('');
const title = (h, p, more = '') => `<section class="band rose"><div class="head" style="margin:0"><h1>${h}</h1><p>${p}</p>${more}</div></section>`;
const levels = [...new Set(LESSONS.map(l => l.level))];
function lessons(level) {
  main.innerHTML = title('Lessons', 'From your first move to master-level ideas. Every topic has positions to try, with hints if you get stuck.', `<div class="row">${levels.map(g => `<a class="btn" href="#lessons-${g.toLowerCase()}">${g}</a>`).join('')}</div>`) + `<section class="band">${groups(LESSONS, 'level', lessonRows)}</section>`;
  if (level) later(() => document.getElementById('level-' + level)?.scrollIntoView());
}
function lesson(id) {
  const l = byId(LESSONS, id); if (!l) return lessons();
  const n = LESSONS.indexOf(l), after = LESSONS[n + 1]; let at = 0; const passed = new Set();
  main.innerHTML = `<section class="band"><div class="play"><div class="b"></div><div class="side">
    <p><a href="#lessons">All lessons</a> <span class="soft">/ ${l.level}</span></p><h1>${l.name}</h1>
    <div class="dots">${l.steps.map((_, i) => `<button type="button" aria-label="Step ${i + 1}"></button>`).join('')}</div>
    <p class="task"></p><p class="msg" role="status"></p>
    <div class="row"><button class="btn back" type="button">Back</button><button class="btn main next" type="button">Next</button><button class="btn hint" type="button">Hint</button><button class="btn show" type="button">Show me</button></div>
  </div></div></section>`;
  const b = new Board($('.b')); let run = null;
  const pass = () => { passed.add(at); if (passed.size === l.steps.length) markDone('lessons', l.id); };
  const go = i => {
    timers.forEach(clearTimeout); at = i; const s = l.steps[i], side = s.f.split(' ')[1];
    b.flip = side === 'b' && !!s.do; $('.task').textContent = s.t; say(s.do ? `Your move, as ${sideName(side)}.` : 'Look at the board, then go on.');
    [...$('.dots').children].forEach((d, k) => { d.className = passed.has(k) ? 'done' : ''; d.toggleAttribute('aria-current', k === i); });
    ['.show', '.hint'].forEach(x => { $(x).disabled = false; $(x).style.display = s.do ? '' : 'none'; }); $('.back').disabled = !i;
    $('.next').textContent = i < l.steps.length - 1 ? 'Next' : after ? `Next lesson: ${after.name}` : 'Back to all lessons';
    if (s.do) run = runLine(b, {fen: s.f, line: s.do, side, arrows: s.a, hl: s.h, anyMate: s.do.endsWith('#'), done() { pass(); say(s.ok, 'good'); $('.show').disabled = $('.hint').disabled = true; }});
    else { b.set(s.f, {arrows: s.a, hl: s.h}); pass(); }
  };
  [...$('.dots').children].forEach((d, k) => d.onclick = () => go(k));
  $('.back').onclick = () => go(at - 1);
  $('.next').onclick = () => at < l.steps.length - 1 ? go(at + 1) : location.hash = after ? 'lesson-' + after.id : 'lessons';
  $('.show').onclick = () => run.reveal(); $('.hint').onclick = () => run.hint();
  go(0);
}

/* ---------- Stepping through moves ---------- */
const moveList = (line, from = 0) => line.split(' ').map((m, i) => `${i % 2 ? '' : `<span>${i / 2 + 1}.</span>`}<button type="button" data-ply="${i + 1}">${m}</button>`).join('');
const stepper = `<div class="row"><button class="btn first" type="button" aria-label="Go to start">Start</button><button class="btn prev" type="button">Back</button><button class="btn main fwd" type="button">Next move</button><button class="btn flip" type="button">Flip board</button></div>`;
function browse(board, line, onPly, start = 0) {
  const moves = line.split(' '); let ply = start;
  const show = (n, animate) => {
    const g = new Chess(); let last = null; moves.slice(0, n).forEach(m => last = g.move(m)); const fwd = n === ply + 1; ply = n;
    board.set(g.fen(), {last, animate: animate && fwd});
    main.querySelectorAll('[data-ply]').forEach(x => { const on = +x.dataset.ply === n; x.toggleAttribute('aria-current', on);
      if (on) { const p = x.parentNode; p.scrollTop = x.offsetTop - p.offsetTop - p.clientHeight / 2; } });
    if ($('.prev')) { $('.prev').disabled = $('.first').disabled = !n; $('.fwd').disabled = n === moves.length; }
    onPly(n);
  };
  const step = d => { const n = ply + d; if (n >= 0 && n <= moves.length) show(n, true); };
  $('.first').onclick = () => show(0); $('.prev').onclick = () => step(-1); $('.fwd').onclick = () => step(1);
  $('.flip').onclick = () => { board.flip = !board.flip; board.draw(); };
  $('.moves').onclick = e => { const m = e.target.closest('[data-ply]'); if (m) show(+m.dataset.ply, true); };
  keys = e => { if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); };
  show(start);
  return n => show(n);
}

/* ---------- Openings ---------- */
const openingCard = o => `<a href="#opening-${o.id}">${miniBoard(fenAfter(o.line, 6))}<h3>${o.name}</h3><p class="soft small">${o.level}${isDone('openings', o.id) ? ', practised' : ''}. ${o.line.split(' ').slice(0, 6).map((m, i) => i % 2 ? m : `${i / 2 + 1}.${m}`).join(' ')}</p></a>`;
function openings() {
  main.innerHTML = title('Openings', 'Every move is explained. Learn the line with hints, then practise it from memory as White or Black.') +
    `<section class="band">${[...new Set(OPENINGS.map(o => o.group))].map((g, i) => `<div class="head" style="${i ? 'margin-top:48px' : ''};margin-bottom:18px"><h2>${g}</h2></div><div class="cards">${OPENINGS.filter(o => o.group === g).map(openingCard).join('')}</div>`).join('')}</section>`;
}
function opening(id) {
  const o = byId(OPENINGS, id); if (!o) return openings();
  main.innerHTML = `<section class="band"><div class="play"><div class="b"></div><div class="side">
    <p><a href="#openings">All openings</a> <span class="soft">/ ${o.level}</span></p><h1>${o.name}</h1><p>${o.idea}</p>
    <div class="ctl side"></div>
    <div class="panel side"></div>
    <div class="row modes">${[['learn', 'Learn the line'], ['w', 'Practise as White'], ['b', 'Practise as Black'], ['trap', 'Line to know']].map(([k, t]) => `<button class="chip" type="button" data-m="${k}">${t}</button>`).join('')}</div>
    <div class="list"></div></div></div></section>
  <section class="band tint"><div class="two"><div><h2>Plans for White</h2><ul>${o.white.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h2>Plans for Black</h2><ul>${o.black.map(x => `<li>${x}</li>`).join('')}</ul></div></div></section>`;
  const b = new Board($('.b')), help = OPENING_HELP[o.id], mainMoves = o.line.split(' ');
  // "3. Bc4" or "3...Bc5", with the full explanation under it
  const label = (moves, n) => `${Math.ceil(n / 2)}${n % 2 ? '. ' : '...'}${moves[n - 1]}`;
  const explain = n => `<div><h3>${label(mainMoves, n)}</h3><p>${o.notes[n - 1]} ${help.why[n - 1]}</p></div>`;
  const mode = m => {
    timers.forEach(clearTimeout); keys = null; b.onMove = () => {}; b.flip = m === 'b';
    main.querySelectorAll('[data-m]').forEach(c => c.setAttribute('aria-pressed', c.dataset.m === m));
    if (m === 'learn' || m === 'trap') {
      const line = m === 'learn' ? o.line : o.trap.line;
      $('.ctl').innerHTML = stepper + (m === 'learn' ? '<div class="row"><button class="btn hint" type="button">Hint: what comes next?</button><button class="btn from" type="button">Play from here</button></div>' : '');
      $('.panel').innerHTML = `${m === 'trap' ? `<h3>${o.trap.name}</h3><p>${o.trap.text}</p>` : '<p class="msg" role="status" style="min-height:0"></p>'}<div class="explain" role="status"></div>`;
      $('.list').innerHTML = `<div class="moves">${moveList(line)}</div>`;
      const moves = line.split(' '); let at = 0, asked = 0;
      browse(b, line, n => {
        at = n; asked = 0;
        const note = m === 'trap' ? help.trap[n] : '';
        $('.explain').innerHTML = !n ? `<p>${m === 'learn' ? 'Press Next move to begin, or try to guess each move first with a hint. The arrow keys work too.' : 'Step through it move by move. The key moves are explained.'}</p>` : m === 'learn' ? explain(n) : `<div><h3>${label(moves, n)}</h3>${note ? `<p>${note}</p>` : ''}</div>`;
        if (m === 'learn') { say(''); $('.hint').disabled = n === moves.length; }
      });
      if (m === 'learn') $('.from').onclick = () => { newGame({moves: moves.slice(0, at), you: at % 2 ? 'b' : 'w'}); location.hash = 'play'; };
      if (m === 'learn') $('.hint').onclick = () => {
        const g = new Chess(); moves.slice(0, at).forEach(x => g.move(x)); const fen = g.fen(), mv = g.move(moves[at]);
        if (++asked === 1) return say(`${sideName(mv.color)} to move. ${help.clues[at]} Press again to see it.`);
        say(`It’s ${mv.san}. Press Next move to play it and see why.`); b.set(fen, {hl: mv.from, arrows: mv.from + mv.to});
      };
    } else {
      $('.list').innerHTML = '';
      $('.ctl').innerHTML = `<div class="row"><button class="btn hint" type="button">Hint</button><button class="btn show" type="button">Show the move</button><button class="btn again" type="button">Start again</button></div>`;
      $('.panel').innerHTML = `<p class="task">Play ${sideName(m)}’s moves from memory.</p><p class="msg" role="status">${m === 'w' ? 'You start.' : 'White starts.'} Stuck? Press Hint up to three times.</p><div class="explain"></div>`;
      const r = runLine(b, {line: o.line, side: m, fen: new Chess().fen(), clue: n => help.clues[n],
        // Explain your move, and keep it on screen while the reply is explained below it
        step: n => { const mine = (n % 2 === 1) === (m === 'w'); $('.explain').innerHTML = (mine || n === 1 ? '' : explain(n - 1)) + explain(n); if (!mine) say('Your move.'); },
        done() { markDone('openings', o.id); say(`That’s the whole line as ${sideName(m)}. Now try the other side, or start again without hints.`, 'good'); }});
      $('.hint').onclick = () => r.hint(n => help.clues[n]); $('.show').onclick = r.reveal; $('.again').onclick = () => mode(m);
    }
  };
  $('.modes').onclick = e => { const c = e.target.closest('[data-m]'); if (c) mode(c.dataset.m); };
  mode('learn');
}

/* ---------- Puzzles ---------- */
let theme = 'All';
function puzzles(id) {
  let list = PUZZLES.filter(p => theme === 'All' || p.theme === theme);
  let p = id ? byId(PUZZLES, id) : list.find(x => !isDone('puzzles', x.id)) || list[0];
  if (!p) p = list[0];
  if (!list.includes(p)) { theme = 'All'; list = PUZZLES; }
  const side = p.fen.split(' ')[1], n = list.indexOf(p), next = list[(n + 1) % list.length];
  main.innerHTML = `<section class="band rose"><div class="play"><div class="b"></div><div class="side">
    <h1>Puzzle ${n + 1} of ${list.length}</h1><p>${LEVEL[p.level]}. ${p.theme}.</p>
    <p class="task">${sideName(side)} to move. ${p.theme === 'Checkmate' ? `Force checkmate in ${Math.ceil(p.line.split(' ').length / 2)}.` : 'Find the best move.'}</p>
    <p class="msg" role="status">Look for checks, captures and threats, in that order.</p>
    <div class="row"><button class="btn hint" type="button">Hint</button><button class="btn show" type="button">Show the move</button><a class="btn main" href="#puzzle-${next.id}">Next puzzle</a></div>
  </div></div></section>
  <section class="band"><div class="head"><h2>All puzzles</h2><div class="row themes">${['All', ...new Set(PUZZLES.map(x => x.theme))].map(t => `<button class="chip" type="button" aria-pressed="${t === theme}">${t}</button>`).join('')}</div></div>
  <div class="nums">${list.map((x, i) => `<a href="#puzzle-${x.id}" class="${isDone('puzzles', x.id) ? 'done' : ''}" ${x === p ? 'aria-current="true"' : ''} aria-label="Puzzle ${i + 1}, ${LEVEL[x.level]}${isDone('puzzles', x.id) ? ', solved' : ''}">${i + 1}</a>`).join('')}</div>
  <p class="soft small" style="margin-top:14px">They get harder as the numbers go up. Yellow means solved.</p></section>`;
  const b = new Board($('.b')); b.flip = side === 'b'; let shown = false;
  const r = runLine(b, {fen: p.fen, line: p.line, side, anyMate: p.theme === 'Checkmate', done() {
    if (!shown) { markDone('puzzles', p.id); $('.nums [aria-current]').classList.add('done'); }
    say((shown ? '' : 'Solved. ') + p.why, 'good'); $('.hint').disabled = $('.show').disabled = true; }});
  $('.hint').onclick = () => { say(p.hint); r.point(); };
  $('.show').onclick = () => { shown = true; r.reveal(); };
  $('.themes').onclick = e => { const c = e.target.closest('button'); if (!c) return; theme = c.textContent; if (location.hash === '#puzzles') render(true); else location.hash = 'puzzles'; };
}

/* ---------- Games and situations ---------- */
const gameRows = list => `<div class="rows">${list.map(([g, sit]) => `<a href="#${sit ? 'situation' : 'game'}-${g.id}"><b>${g.name}</b>${tag('games', g.id)}<span>${sit ? g.ask : `${g.white} v ${g.black}, ${g.where}`}</span></a>`).join('')}</div>`;
function games() {
  main.innerHTML = title('Real game situations', 'Decide first, then see what happens. Everyday positions test your judgement. Famous games let you find the moves the masters found.') +
    `<section class="band"><div class="grp"><h2>Everyday decisions</h2>${gameRows(SITUATIONS.map(s => [s, 1]))}</div><div class="grp"><h2>Famous games</h2>${gameRows(GAMES.map(g => [g, 0]))}</div></section>`;
}
function situation(id) {
  const s = byId(SITUATIONS, id); if (!s) return games();
  const side = s.fen.split(' ')[1], next = SITUATIONS[SITUATIONS.indexOf(s) + 1];
  const opts = s.opts.map((o, i) => [...o, !i]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  main.innerHTML = `<section class="band"><div class="play"><div class="b"></div><div class="side"><p><a href="#games">All situations</a></p><h1>${s.name}</h1><p class="task">${s.ask}</p>
    <div class="opts">${opts.map((o, i) => `<button class="btn" type="button" data-i="${i}">${o[0]}</button>`).join('')}</div><p class="msg" role="status">Choose a move to see it on the board.</p>
    <div class="row"><a class="btn main" href="#${next ? 'situation-' + next.id : 'game-' + GAMES[0].id}">${next ? 'Next situation' : 'On to the famous games'}</a></div></div></div></section>`;
  const b = new Board($('.b')); b.flip = side === 'b'; b.set(s.fen);
  $('.opts').onclick = e => { const x = e.target.closest('[data-i]'); if (!x) return; const [san, why, ok] = opts[x.dataset.i], g = new Chess(s.fen), last = g.move(san);
    b.set(g.fen(), {last, animate: true}); x.classList.add(ok ? 'right' : 'wrong'); say(why, ok ? 'good' : 'bad'); if (ok) markDone('games', s.id); };
}
function game(id) {
  const g = byId(GAMES, id); if (!g) return games();
  const line = g.pgn.split(' '), b0 = `<p class="soft">${g.white} v ${g.black}. ${g.where}. ${g.result}</p>`, next = GAMES[GAMES.indexOf(g) + 1];
  main.innerHTML = `<section class="band"><div class="play"><div class="b"></div><div class="side"><p><a href="#games">All games</a> <span class="soft">/ ${g.teaches}</span></p><h1>${g.name}</h1>${b0}
    <div class="row modes">${g.moments.map((m, i) => `<button class="chip" type="button" data-m="${i}">Moment ${i + 1}</button>`).join('')}<button class="chip" type="button" data-m="all">Replay the game</button></div><div class="panel side"></div></div></div></section>`;
  const b = new Board($('.b')), found = new Set();
  const mode = m => {
    timers.forEach(clearTimeout); keys = null; b.onMove = () => {};
    main.querySelectorAll('[data-m]').forEach(c => c.setAttribute('aria-pressed', c.dataset.m === String(m)));
    if (m === 'all') {
      b.flip = g.moments[0].at % 2 === 1;
      $('.panel').innerHTML = `<p class="msg" role="status"></p>${stepper}<div class="moves">${moveList(g.pgn)}</div>${next ? `<div class="row"><a class="btn" href="#game-${next.id}">Next game: ${next.name}</a></div>` : ''}`;
      return browse(b, g.pgn, n => { const mo = g.moments.find(x => x.at === n - 1); say(mo ? mo.why : n === line.length ? `Final position. ${g.result}.` : n ? '' : 'Play through the whole game with Next move or the arrow keys.'); });
    }
    const mo = g.moments[m], side = mo.at % 2 ? 'b' : 'w', gm = new Chess(); let last; line.slice(0, mo.at).forEach(x => last = gm.move(x)); b.flip = side === 'b';
    $('.panel').innerHTML = `<p class="task">${mo.ask}</p><p class="msg" role="status">Move ${Math.floor(mo.at / 2) + 1}, ${sideName(side)} to play.</p><div class="row"><button class="btn hint" type="button">Hint</button><button class="btn show" type="button">Show the move</button><button class="btn main on" type="button">${m < g.moments.length - 1 ? 'Next moment' : 'Replay the game'}</button></div>`;
    const r = runLine(b, {fen: gm.fen(), line: line[mo.at], side, last, done() { found.add(m); if (found.size === g.moments.length) markDone('games', g.id); say(`${line[mo.at]}. ${mo.why}`, 'good'); $('.hint').disabled = $('.show').disabled = true; }});
    $('.hint').onclick = () => { say(mo.hint); r.point(); }; $('.show').onclick = r.reveal;
    $('.on').onclick = () => mode(m < g.moments.length - 1 ? m + 1 : 'all');
  };
  $('.modes').onclick = e => { const c = e.target.closest('[data-m]'); if (c) mode(c.dataset.m === 'all' ? 'all' : +c.dataset.m); };
  mode(0);
}

/* ---------- Play the computer ---------- */
const RANK = [[1000, 'Beginner'], [1300, 'Casual player'], [1600, 'Club player'], [1900, 'Strong club player'], [2200, 'Expert'], [2400, 'Master'], [2600, 'Grandmaster'], [9999, 'Elite grandmaster']];
const FIRST = new Chess().fen();
let match = null;
try { match = JSON.parse(localStorage.getItem('chess-game')); } catch {}
const keep = () => { try { localStorage.setItem('chess-game', JSON.stringify(match)); } catch {} };
const newGame = o => { const start = o.start || FIRST; match = {start, moves: o.moves || [], you: o.you || start.split(' ')[1], elo: match?.elo || 1200, quit: false}; keep(); };
let turnId = 0;
function play() {
  if (!match?.start) newGame({you: 'w'});
  main.innerHTML = `<section class="band"><div class="play"><div class="b"></div><div class="side">
    <h1>Play the computer</h1>
    <p class="msg" role="status"></p>
    <div class="row"><button class="btn undo" type="button">Take back</button><button class="btn hint" type="button">Hint</button><button class="btn flip" type="button">Flip board</button><button class="btn quit" type="button">Resign</button></div>
    <div class="strength"><label for="elo">Strength: <b id="elo-now"></b></label><input id="elo" type="range" min="${ENGINE_MIN}" max="${ENGINE_MAX}" step="100" value="${match.elo}"><p class="soft small">From 800 to 2800. Ratings are approximate. You can change this during a game.</p></div>
    <div class="row"><button class="btn main" type="button" data-new="w">New game as White</button><button class="btn main" type="button" data-new="b">New game as Black</button></div>
    <div class="sheet"></div>
    <div class="row"><button class="btn review" type="button">Review this game</button></div>
  </div></div></section>`;
  const b = new Board($('.b')); let game, last, busy = false;
  const load = () => { game = new Chess(match.start); last = null; match.moves.forEach(m => last = game.move(m)); };
  const uci = () => game.history({verbose: true}).map(m => m.from + m.to + (m.promotion || ''));
  const over = () => match.quit || game.game_over();
  const result = () => match.quit ? 'You resigned. Start a new game when you’re ready.'
    : game.in_checkmate() ? (game.turn() === match.you ? 'Checkmate. The computer wins this one.' : 'Checkmate. You win!')
    : game.in_stalemate() ? 'Stalemate. The game is a draw.' : game.insufficient_material() ? 'Draw. Neither side has enough pieces left to mate.'
    : game.in_threefold_repetition() ? 'Draw. The same position came up three times.' : 'Draw. Fifty moves without a capture or a pawn move.';
  const show = (animate, extra = {}) => {
    const mine = !over() && game.turn() === match.you;
    b.set(game.fen(), {side: mine ? match.you : null, last, animate, ...extra});
    const f = match.start.split(' '); let n = +f[5], w = f[1] === 'w';
    $('.sheet').innerHTML = match.moves.map((m, i) => { const t = `${w ? `<span>${n}.</span> ` : i ? '' : `<span>${n}...</span> `}${m} `; if (!w) n++; w = !w; return t; }).join('');
    $('.sheet').scrollTop = 1e6;
    $('.undo').disabled = !match.moves.some((_, i) => (i % 2 === 0) === (f[1] === match.you)) || match.quit;
    $('.review').disabled = !match.moves.length || match.start !== FIRST; $('.hint').disabled = !mine || busy; $('.quit').disabled = over();
  };
  const strength = () => { $('#elo-now').textContent = `${match.elo}, ${RANK.find(r => match.elo < r[0])[1].toLowerCase()}`; $('#elo').setAttribute('aria-valuetext', $('#elo-now').textContent); };
  const trouble = () => { busy = false; say(location.protocol === 'file:' ? 'The computer opponent can’t run from a file opened by double-clicking. Open the site through a web address.' : 'The computer opponent didn’t load. Check your connection, then start a new game.', 'bad'); };
  const next = () => {
    if (over()) return say(result(), 'good');
    if (game.turn() === match.you) return say(game.in_check() ? 'You’re in check. Your move.' : `Your move, as ${sideName(match.you)}.`);
    const id = ++turnId, from = Date.now(); say(Engine.worker ? 'The computer is thinking…' : 'Loading the computer opponent…');
    Engine.think(match.start, uci(), match.elo).then(m => {
      if (id !== turnId) return;
      later(() => { if (id !== turnId) return; last = game.move({from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4]}); match.moves.push(last.san); keep(); show(true); next(); }, Math.max(0, 450 - Date.now() + from));
    }, () => { if (id === turnId) trouble(); });
  };
  const halt = () => { turnId++; busy = false; Engine.stop(); };
  b.onMove = san => { halt(); last = game.move(san); match.moves.push(san); keep(); show(true); next(); };
  $('.undo').onclick = () => { halt(); do match.moves.pop(); while (match.moves.length && (match.moves.length % 2 === 0) !== (match.start.split(' ')[1] === match.you)); keep(); load(); show(); next(); };
  $('.hint').onclick = () => {
    const id = ++turnId; busy = true; $('.hint').disabled = true; say('Looking for a good move…');
    Engine.think(match.start, uci(), ENGINE_MAX).then(m => { if (id !== turnId) return; busy = false; const san = new Chess(game.fen()).move({from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4]}).san; show(false, {arrows: m.slice(0, 4), hl: m.slice(0, 2)}); say(`Try ${san}.`); }, () => { if (id === turnId) trouble(); });
  };
  $('.flip').onclick = () => { b.flip = !b.flip; b.draw(); };
  $('.review').onclick = () => { report = {text: match.moves.join(' '), you: match.you, run: true}; location.hash = 'review'; };
  $('.quit').onclick = () => { halt(); match.quit = true; keep(); show(); next(); };
  $('#elo').oninput = e => { match.elo = +e.target.value; strength(); keep(); };
  main.querySelectorAll('[data-new]').forEach(x => x.onclick = () => { halt(); newGame({you: x.dataset.new}); b.flip = match.you === 'b'; load(); show(); next(); });
  b.flip = match.you === 'b'; load(); strength(); show(); next();
}

/* ---------- Review a game ---------- */
const SAMPLE = 'e4,e5,nf3,nc6,bc4,nd4,nxe5,qg5,nxf7,qxg2,rf1,qxe4,be2,nf3';
let report = null; // {text, you, moves, evals, notes}
try { report = JSON.parse(localStorage.getItem('chess-review')); } catch {}
const keepReport = () => { try { localStorage.setItem('chess-review', JSON.stringify(report)); } catch {} };
let account = null; // {name, months, games, seen}: the Chess.com list, kept while the site is open
const MY_CHESS_COM = 'coolguy57598'; // filled in until someone looks up another name
let accountName = MY_CHESS_COM;
try { accountName = localStorage.getItem('chess-com-name') || MY_CHESS_COM; } catch {}
function review() {
  if (report?.evals) return reviewed();
  report ??= {text: '', you: 'w'};
  main.innerHTML = `<section class="band rose"><div class="head" style="margin:0"><h1>Review your game</h1><p>Pick a game from your Chess.com account, or paste the moves from any game. The engine checks every one, explains it, and shows what to play instead of the mistakes.</p></div></section>
  <section class="band tint"><div class="side">
    <h2>From Chess.com</h2>
    <form class="row lookup"><label for="cc-name">Username</label><input type="text" id="cc-name" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="80"><button class="btn main" type="submit">Get my games</button></form>
    <p class="soft small">Only your public, finished games are read. No password needed. Your username is remembered in this browser.</p>
    <p class="cc-note" role="status"></p><div class="rows cc-list"></div><div class="row"><button class="btn older" type="button" hidden>Show older games</button></div></div></section>
  <section class="band"><div class="side" style="max-width:760px">
    <h2>Or paste your moves</h2>
    <p class="soft small"><a href="#ratings">See what each rating means, from Brilliant to Blunder</a></p>
    <label for="moves-in"><b>Your moves</b> <span class="soft">in order, White first</span></label>
    <textarea id="moves-in" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="e4,e5,nf3,nc6"></textarea>
    <p class="soft small">Commas, spaces, numbers (1. e4 e5) and full game exports from chess sites all work. Capital letters don’t matter.</p>
    <div class="row"><span>I played</span><button class="chip" type="button" data-you="w">White</button><button class="chip" type="button" data-you="b">Black</button></div>
    <div class="row"><button class="btn main go" type="button">Review my game</button><button class="btn sample" type="button">Try an example</button></div>
    <p class="msg" role="status"></p><div class="bar" hidden><i style="width:0"></i></div></div></section>`;
  const box = $('#moves-in'), who = () => main.querySelectorAll('[data-you]').forEach(x => x.setAttribute('aria-pressed', x.dataset.you === report.you));
  box.value = report.text; who();
  box.oninput = () => { report.text = box.value; keepReport(); };
  main.querySelectorAll('[data-you]').forEach(x => x.onclick = () => { report.you = x.dataset.you; who(); keepReport(); });
  $('.sample').onclick = () => { box.value = report.text = SAMPLE; report.you = 'w'; who(); keepReport(); say('This is an example game, with a well-known trap in it. Press Review my game.'); };
  const go = async () => {
    const read = Review.parse(box.value); if (read.error) return say(read.error, 'bad');
    const id = ++turnId, g = new Chess(), played = [], evals = [], mine = report;
    const lock = on => main.querySelectorAll('.go,.sample,.cc-list button,.older,.lookup button,#moves-in').forEach(x => x.disabled = on);
    lock(true); $('.bar').hidden = false; say('Loading the engine…');
    try {
      for (let i = 0; i <= read.moves.length; i++) {
        if (g.game_over()) evals.push({over: g.in_checkmate() ? (g.turn() === 'w' ? 'b' : 'w') : 'draw'});
        else { const e = await Engine.study(played), s = g.turn() === 'w' ? 1 : -1, white = x => x && (x.mate != null ? {mate: x.mate * s, pv: x.pv} : {cp: x.cp * s, pv: x.pv}); evals.push({...white(e), next: white(e.next)}); }
        if (id !== turnId) return;
        $('.bar i').style.width = `${(i + 1) / (read.moves.length + 1) * 100}%`; say(`Checking move ${Math.min(read.moves.length, i + 1)} of ${read.moves.length}…`);
        if (i < read.moves.length) { const m = g.move(read.moves[i]); played.push(m.from + m.to + (m.promotion || '')); }
      }
    } catch {
      if (id !== turnId) return;
      lock(false); $('.bar').hidden = true;
      return say(location.protocol === 'file:' ? 'The engine can’t run from a file opened by double-clicking. Open the site through a web address.' : 'The engine didn’t load. Check your connection and try again.', 'bad');
    }
    Object.assign(mine, {moves: read.moves, notes: read.notes, evals}); keepReport(); reviewed(); scrollTo(0, 0);
  };
  $('.go').onclick = go;

  const field = $('#cc-name'), note = t => { const n = $('.cc-note'); if (n) n.textContent = t; };
  const list = () => {
    $('.cc-list').replaceChildren(...account.games.map(x => {
      const row = document.createElement('button'), b = document.createElement('b'), d = document.createElement('span'); row.type = 'button';
      b.textContent = `${x.result} against ${x.foe}${x.rating ? ` (${x.rating})` : ''}`;
      d.textContent = `You were ${sideName(x.you)}, ${x.kind}, ${new Date(x.end * 1000).toLocaleDateString(undefined, {day: 'numeric', month: 'short', year: 'numeric'})}`;
      row.append(b, d); row.onclick = () => { box.value = report.text = x.pgn; report.you = x.you; who(); keepReport(); box.scrollIntoView({block: 'center'}); go(); };
      return row;
    }));
    $('.older').hidden = account.seen >= account.months.length;
    note(account.games.length ? `${account.games.length} recent games for ${account.name}. Choose one to review it.` : `No games to review for ${account.name} yet.`);
  };
  const WRONG = {missing: 'Chess.com has no player with that username. Check the spelling.', busy: 'Chess.com is busy right now. Wait a minute, then try again.', down: 'Chess.com had a problem. Try again in a little while.',
    blocked: 'This page couldn’t reach Chess.com. Check your connection. If you’re viewing the site inside claude.ai, this only works on the site’s own web address, so paste your moves below instead.'};
  // Loads months until there are some new games to show
  const more = async who => {
    const had = who.games.length; let tries = 0;
    while (who.seen < who.months.length && who.games.length < had + 10 && tries++ < 6) who.games.push(...await ChessCom.games(who.months[who.seen], who.name)), who.seen++;
  };
  const busy = async work => {
    const b = main.querySelectorAll('.lookup button,.older'); b.forEach(x => x.disabled = true); note('Getting your games from Chess.com…');
    try { await work(); if (field.isConnected) list(); } catch (e) { note(WRONG[e.message] || WRONG.down); }
    b.forEach(x => x.disabled = false);
  };
  field.value = accountName;
  $('.lookup').onsubmit = e => {
    e.preventDefault(); const name = ChessCom.tidy(field.value); if (!name) return note('Type your Chess.com username first.');
    $('.cc-list').replaceChildren(); $('.older').hidden = true;
    busy(async () => { const a = {name, months: await ChessCom.months(name), games: [], seen: 0}; await more(a); account = a; accountName = name; try { localStorage.setItem('chess-com-name', name); } catch {} });
  };
  $('.older').onclick = () => busy(() => more(account));
  if (account) list();
  if (report.run) { delete report.run; go(); }
}
function reviewed() {
  const {moves, evals, notes} = report, rows = Review.judge(moves, evals), line = moves.join(' ');
  const total = c => Review.summary(rows, c), slips = rows.map((x, i) => ({...x, n: i + 1})).filter(x => x.bad), stars = rows.map((x, i) => ({...x, n: i + 1})).filter(x => x.kind === 'Brilliant' || x.kind === 'Great'), name = rows.map(x => x.opening).filter(Boolean).pop();
  const ending = evals.at(-1).over;
  const card = c => { const t = total(c); return `<div><h2>${sideName(c)}${c === report.you ? ' (you)' : ''}</h2><div class="score"><div><strong>${t.accuracy ?? '–'}${t.accuracy == null ? '' : '%'}</strong>accuracy</div><div><strong>${t.brilliant}</strong>brilliant</div><div><strong>${t.great}</strong>great</div><div><strong>${t.good}</strong>good moves</div><div><strong>${t.inaccuracies}</strong>inaccuracies</div><div><strong>${t.mistakes}</strong>mistakes</div><div><strong>${t.blunders}</strong>blunders</div></div></div>`; };
  const jumps = list => `<div class="rows">${list.map(x => `<a href="#review" data-go="${x.n}"><b>${Math.ceil(x.n / 2)}${x.n % 2 ? '. ' : '...'}${x.san}</b><em></em><span>${x.kind}, ${sideName(x.side)}</span></a>`).join('')}</div>`;
  main.innerHTML = `<section class="band"><div class="play"><div class="b"></div><div class="side">
    <h1>Your game, explained</h1>
    ${stepper}<div class="row"><button class="btn slip" type="button">Next mistake</button><button class="btn better" type="button">Show the better move</button></div>
    <div class="eval" role="img" aria-label="Who is ahead, described below"><span>White</span><div><i></i></div><span>Black</span></div>
    <div class="explain" role="status"></div><div class="moves">${moveList(line)}</div>
    <div class="row"><button class="btn other" type="button">Review another game</button></div></div></div></section>
  <section class="band tint"><div class="two">${card(report.you)}${card(report.you === 'w' ? 'b' : 'w')}</div><p class="soft small" style="margin-top:18px">Accuracy is an estimate of how close the moves were to the engine’s choices. <a href="#ratings">What the ratings mean, with an example of each</a></p></section>
  ${stars.length ? `<section class="band"><h2>Brilliant and great moves</h2>${jumps(stars)}</section>` : ''}
  <section class="band"><div class="two"><div><h2>What to work on</h2><ul>${Review.tips(rows, report.you).map(x => `<li>${x}</li>`).join('')}</ul></div>
    <div><h2>${slips.length ? 'Key mistakes' : 'No clear mistakes'}</h2>${slips.length ? jumps([...slips].sort((a, b) => b.loss - a.loss).slice(0, 6).sort((a, b) => a.n - b.n)) : '<p>Neither side made a move the engine objects to.</p>'}</div></div></section>`;
  const b = new Board($('.b')); b.flip = report.you === 'b'; let ply = 0;
  rows.forEach((x, i) => (x.bad || x.kind === 'Brilliant' || x.kind === 'Great') && $(`[data-ply="${i + 1}"]`).classList.add(x.kind));
  const jump = browse(b, line, n => {
    ply = n; const x = rows[n - 1], e = evals[n], v = e.over ? (e.over === 'draw' ? 0 : e.over === 'w' ? 9999 : -9999) : e.mate != null ? e.mate * 9999 : e.cp;
    $('.eval i').style.width = `${50 + 50 * (2 / (1 + Math.exp(-0.00368 * v)) - 1)}%`;
    $('.explain').replaceChildren(); const box = document.createElement('div'); $('.explain').append(box);
    if (!x) box.innerHTML = `<p>Press Next move to go through the game, or Next mistake to jump to the moves that mattered. ${name ? `You played the ${name}.` : ''}</p>${(notes || []).map(() => '<p class="soft small"></p>').join('')}`, box.querySelectorAll('.small').forEach((p, i) => p.textContent = notes[i]);
    else box.innerHTML = `<h3>${Math.ceil(n / 2)}${n % 2 ? '. ' : '...'}${x.san} <a class="verdict ${x.kind}" href="#ratings-${x.kind.toLowerCase()}" title="What ${x.kind} means">${x.kind}</a></h3><p>${x.text}</p><p class="soft small" style="margin-top:8px">${ending && n === moves.length ? (ending === 'draw' ? 'The game ends in a draw.' : `${sideName(ending)} wins by checkmate.`) : `${x.standing}${x.standing === x.score ? '' : ` (${x.score})`}.`}</p>`;
    $('.better').disabled = !x?.best; $('.slip').disabled = !slips.some(s => s.n > n);
  });
  $('.slip').onclick = () => jump(slips.find(s => s.n > ply).n);
  $('.better').onclick = () => { const g = new Chess(); moves.slice(0, ply - 1).forEach(m => g.move(m)); const u = rows[ply - 1].best; b.set(g.fen(), {arrows: u, hl: u.slice(0, 2)}); };
  $('.other').onclick = () => { report = {text: '', you: report.you}; keepReport(); review(); scrollTo(0, 0); };
  main.querySelectorAll('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); jump(+a.dataset.go); scrollTo(0, 0); });
}

/* ---------- What the ratings mean ---------- */
function ratings(id) {
  const r = RATINGS.find(x => x.kind.toLowerCase() === id) || RATINGS[0], moves = r.line.split(' '), g = new Chess(); moves.slice(0, r.at).forEach(m => g.move(m));
  const side = r.at % 2 ? 'White' : 'Black', num = `${Math.ceil(r.at / 2)}${r.at % 2 ? '. ' : '...'}${moves[r.at - 1]}`;
  main.innerHTML = title('What the ratings mean', 'The game review gives every move one of these ratings. Choose one to see an example.') + `<section class="band"><div class="kinds" role="group" aria-label="Ratings">${RATINGS.map(x => `<a href="#ratings-${x.kind.toLowerCase()}"${x === r ? ' aria-current="true"' : ''}>${x.kind}${x.sign ? ` ${x.sign}` : ''}</a>`).join("")}</div></section>
  <section class="band" style="padding-top:0"><div class="play"><div class="b"></div><div class="side"><h2><span class="verdict ${r.kind}">${r.kind}${r.sign ? ` ${r.sign}` : ''}</span></h2><p>${r.means}</p>
    <div class="row"><button class="btn prev" type="button">Back</button><button class="btn main fwd" type="button">Show the move</button>${r.best ? '<button class="btn better" type="button">Show the better move</button>' : ''}</div>
    <div class="explain" role="status"></div><p class="soft small">Example from: ${r.from}</p><a class="btn" href="#review">Review a game</a></div></div></section>`;
  const b = new Board($('.b')); b.flip = side === 'Black'; let n = r.at - 1;
  const show = (to, animate) => {
    n = to; const h = new Chess(); let last = null; moves.slice(0, n).forEach(m => last = h.move(m)); b.set(h.fen(), {last, animate});
    const on = n - r.at, box = $('.explain');
    box.innerHTML = on < 0 ? `<p>${side} is about to play. ${{Brilliant: 'Can you find the sacrifice?', Great: 'Can you find the only good move?', Checkmate: 'Can you find the checkmate?'}[r.kind] || `Press Show the move to see the example.`}</p>`
      : `<h3>${num} <span class="verdict ${r.kind}">${r.kind}</span></h3><p>${r.text}</p><p class="soft small" style="margin-top:8px">${on ? `Then ${moves.slice(r.at, n).join(', ')}.` : `${r.standing}.`}</p>`;
    $('.prev').disabled = on < 0; $('.fwd').disabled = n === moves.length; $('.fwd').textContent = on < 0 ? 'Show the move' : 'What happens next';
  };
  $('.prev').onclick = () => show(n - 1); $('.fwd').onclick = () => show(n + 1, true);
  if (r.best) $('.better').onclick = () => { show(r.at - 1); b.set(b.game.fen(), {arrows: r.best, hl: r.best.slice(0, 2)}); };
  keys = e => { if (e.key === 'ArrowLeft' && n >= r.at) show(n - 1); if (e.key === 'ArrowRight' && n < moves.length) show(n + 1, true); };
  show(n);
}

/* ---------- Pages ---------- */
const PAGES = {home, lessons, lesson, openings, opening, puzzles: () => puzzles(), puzzle: puzzles, games, game, situation, play, review, ratings};
const TAB = {lesson: 'lessons', opening: 'openings', puzzle: 'puzzles', game: 'games', situation: 'games', ratings: 'review'};
function render(stay) {
  timers.forEach(clearTimeout); timers = []; keys = null; turnId++; Engine.stop();
  const h = location.hash.slice(1), cut = h.indexOf('-'), page = cut < 0 ? h : h.slice(0, cut), known = Object.hasOwn(PAGES, page) ? page : 'home';
  PAGES[known](cut < 0 ? undefined : h.slice(cut + 1));
  document.querySelectorAll('header nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + (TAB[known] || known)));
  if (stay !== true) scrollTo(0, 0);
}
addEventListener('hashchange', () => { render(); main.focus({preventScroll: true}); });
addEventListener('keydown', e => { if (keys && !e.target.closest('textarea,input') && !e.altKey && !e.ctrlKey && !e.metaKey && e.key.startsWith('Arrow')) keys(e); });
document.getElementById('skip').onclick = e => { e.preventDefault(); main.focus(); };
render(true);
}
