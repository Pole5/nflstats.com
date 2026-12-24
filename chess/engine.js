// Talks to Stockfish, which runs in a background worker. Strength is a rating from 800 to 2800.
const ENGINE_MIN = 800, ENGINE_MAX = 2800;
const Engine = {
  worker: null, ready: null, queue: Promise.resolve(), onLine: null,
  start() {
    return this.ready ??= new Promise((ok, fail) => {
      const base = new URL('vendor/stockfish/stockfish-19-lite-single', document.baseURI).href;
      const broken = () => { this.worker?.terminate(); this.worker = this.ready = null; fail(new Error('engine did not start')); };
      const slow = setTimeout(broken, 45000);
      try { this.worker = new Worker(`${base}.js#${encodeURIComponent(base + '.wasm')}`); } catch { clearTimeout(slow); return broken(); }
      this.worker.onerror = () => { clearTimeout(slow); broken(); };
      this.worker.onmessage = e => String(e.data).split('\n').forEach(l => { if (l.trim() === 'uciok') { clearTimeout(slow); ok(); } this.onLine?.(l.trim()); });
      this.worker.postMessage('uci');
    });
  },
  // Resolves to a move such as "e2e4". start is a FEN, moves are like "e2e4".
  think(start, moves, rating) {
    const job = async () => {
      await this.start();
      const elo = Math.min(ENGINE_MAX, Math.max(ENGINE_MIN, rating));
      // Stockfish's own scale starts at 1320. Below that, it sometimes picks one of its weaker ideas.
      const slip = elo < 1320 && Math.random() < (1400 - elo) / 1000, w = this.worker, found = {};
      return new Promise(done => {
        this.onLine = l => {
          const m = l.match(/ multipv (\d+) score (cp|mate) (-?\d+).* pv (\S+)/);
          if (m) found[m[1]] = {score: m[2] === 'cp' ? +m[3] : m[3] > 0 ? 9999 : -9999, move: m[4]};
          if (!l.startsWith('bestmove')) return;
          this.onLine = null;
          const all = Object.values(found), near = slip ? all.filter(x => x.score > all[0].score - 350) : [];
          done(near.length ? near[Math.floor(Math.random() * near.length)].move : l.split(' ')[1]);
        };
        [`setoption name UCI_LimitStrength value ${!slip}`, `setoption name UCI_Elo value ${Math.max(1320, elo)}`, `setoption name MultiPV value ${slip ? 8 : 1}`,
          `position fen ${start}${moves.length ? ' moves ' + moves.join(' ') : ''}`, slip ? 'go depth 5' : `go movetime ${elo < 1320 ? 200 : 400 + Math.round((elo - 1320) / 2)}`].forEach(c => w.postMessage(c));
      });
    };
    return this.queue = this.queue.catch(() => {}).then(job);
  },
  // Full-strength look at one position. Resolves to {cp or mate, pv, next}, scored for the side to move.
  // next is the second-best move, which shows whether the best one was the only good choice.
  study(moves) {
    const job = async () => {
      await this.start();
      return new Promise(done => {
        const found = {};
        this.onLine = l => {
          const m = l.match(/ multipv (\d) score (cp|mate) (-?\d+) (?!lowerbound|upperbound).*? pv (.+)$/);
          if (m) found[m[1]] = {[m[2]]: +m[3], pv: m[4].split(' ').slice(0, m[1] === '1' ? 8 : 1)};
          if (l.startsWith('bestmove')) { this.onLine = null; done({...(found[1] || {cp: 0, pv: []}), next: found[2] || null}); }
        };
        ['setoption name UCI_LimitStrength value false', 'setoption name MultiPV value 2', `position startpos${moves.length ? ' moves ' + moves.join(' ') : ''}`, 'go depth 15 movetime 700'].forEach(c => this.worker.postMessage(c));
      });
    };
    return this.queue = this.queue.catch(() => {}).then(job);
  },
  stop() { if (this.onLine) this.worker?.postMessage('stop'); }
};
