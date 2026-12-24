// Reads a player's finished games from Chess.com's public API. No login, and nothing is ever sent except the username.
const ChessCom = (() => {
  const LOST = ['checkmated', 'resigned', 'timeout', 'abandoned', 'lose'];
  async function get(url) {
    let r;
    try { r = await fetch(url); } catch { throw new Error('blocked'); }
    if (r.status === 404 || r.status === 410) throw new Error('missing');
    if (r.status === 429) throw new Error('busy');
    if (!r.ok) throw new Error('down');
    return r.json();
  }
  const tidy = name => name.trim().replace(/^@/, '').replace(/^.*chess\.com\/(member\/)?/i, '').replace(/[/?#].*$/, '').toLowerCase();
  // Months with games, newest first
  const months = async name => ((await get(`https://api.chess.com/pub/player/${encodeURIComponent(name)}/games/archives`)).archives || []).filter(u => u.startsWith('https://api.chess.com/')).reverse();
  // One month's games, newest first. Variants such as Chess960 are left out because they can't be reviewed.
  async function games(month, name) {
    return ((await get(month)).games || []).filter(g => g.rules === 'chess' && g.pgn && !/\[\s*FEN\s/i.test(g.pgn)).map(g => {
      const you = g.white.username.toLowerCase() === name ? 'w' : 'b', me = you === 'w' ? g.white : g.black, foe = you === 'w' ? g.black : g.white;
      return {pgn: g.pgn, you, foe: foe.username, rating: foe.rating, kind: g.time_class, end: g.end_time, result: me.result === 'win' ? 'Won' : LOST.includes(me.result) ? 'Lost' : 'Drew'};
    }).sort((a, b) => b.end - a.end);
  }
  return {tidy, months, games};
})();
