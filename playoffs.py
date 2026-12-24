"""Playoff chances: play out the remaining regular season many times using betting lines, then apply the NFL's tiebreakers."""
import math, random, collections
DIV = {t: d for d, ts in {'AE':'BUF MIA NE NYJ','AN':'BAL CIN CLE PIT','AS':'HOU IND JAX TEN','AW':'DEN KC LV LAC','NE':'DAL NYG PHI WAS','NN':'CHI DET GB MIN','NS':'ATL CAR NO TB','NW':'ARI LA SF SEA'}.items() for t in ts.split()}
def ratings(games):
    """Team strength from recent point spreads, for games with no line yet."""
    L = [(g['home_team'], g['away_team'], float(g['spread_line']), g['location'] == 'Neutral') for g in games if g['game_type'] == 'REG' and g['spread_line'] != '']
    L = L[-110:]; r = dict.fromkeys(DIV, 0.0); hfa = 1.5
    for _ in range(300):
        for h, a, s, n in L:
            e = s - (r[h] - r[a] + (0 if n else hfa)); r[h] += .03 * e; r[a] -= .03 * e
    return r, hfa
def chances(games):
    out = simulate(games)
    # A team at 0 or 100 gets a stress test: it wins (or loses) out while every other game is a coin flip
    for t, v in out.items():
        if v[0] in (0, 100):
            x = simulate(games, 1000, 2, (t, 1 if v[0] == 0 else 0))[t][0]
            if x != v[0]: v[0] = .01 if v[0] == 0 else 99.99
    return out
def simulate(games, n=10000, seed=1, force=None):
    rnd = random.Random(seed); reg = [g for g in games if g['game_type'] == 'REG']; r, hfa = ratings(games)
    base, todo = [], []
    for g in reg:
        h, a = g['home_team'], g['away_team']
        if g['home_score'] != '':
            d = int(g['home_score']) - int(g['away_score']); base.append((h, a, 1 if d > 0 else 0 if d < 0 else .5)); continue
        if g['home_moneyline'] and g['away_moneyline']:
            i = lambda x: 100 / (x + 100) if x > 0 else -x / (100 - x)
            ph, pa = i(float(g['home_moneyline'])), i(float(g['away_moneyline'])); p = ph / (ph + pa)
        else:
            m = float(g['spread_line']) if g['spread_line'] else r[h] - r[a] + (0 if g['location'] == 'Neutral' else hfa)
            p = .5 * (1 + math.erf(m / (13 * math.sqrt(2))))
        if force: p = force[1] if h == force[0] else 1 - force[1] if a == force[0] else .5
        todo.append((h, a, p))
    if not todo and not base: return {}
    made = collections.Counter(); won = collections.Counter(); sims = n if todo else 1
    sched = collections.defaultdict(list)          # team -> [(opponent, game index, is_home)]
    for i, (h, a, _) in enumerate(base + todo): sched[h].append((a, i, 1)); sched[a].append((h, i, 0))
    fixed = [x[2] for x in base]; gp = {t: len(s) for t, s in sched.items()}
    for _ in range(sims):
        res = fixed + [1 if rnd.random() < p else 0 for _, _, p in todo]
        pt = lambda x: res[x[1]] if x[2] else 1 - res[x[1]]
        W = {t: sum(res[i] if hm else 1 - res[i] for _, i, hm in s) for t, s in sched.items()}
        pct = lambda t: W[t] / gp[t]
        def rec(t, f):
            l = [pt(x) for x in sched[t] if f(x[0])]
            return (sum(l) / len(l) if l else None), len(l)
        def strength(t, beaten):
            o = [x[0] for x in sched[t] if not beaten or pt(x) == 1]
            return sum(W[x] for x in o) / sum(gp[x] for x in o) if o else 0
        def cut(s, vals):
            if any(v is None for v in vals.values()): return s
            m = max(vals.values()); return [t for t in s if vals[t] > m - 1e-9]
        def best(s, wild):
            s = list(s)
            while len(s) > 1:
                if wild:                           # only the top club from each division stays in a wild card tie
                    by = collections.defaultdict(list)
                    for t in s: by[DIV[t]].append(t)
                    if len(by) == 1: return best(s, False)
                    if any(len(x) > 1 for x in by.values()): s = [best(x, False) for x in by.values()]; continue
                S = set(s); common = set.intersection(*[{x[0] for x in sched[t]} for t in s])
                h2h = {t: rec(t, lambda o: o in S) for t in s}
                steps = []
                if not wild: steps.append(lambda: {t: h2h[t][0] for t in s})
                elif len(s) == 2: steps.append(lambda: {t: h2h[t][0] for t in s})
                else:
                    def sweep():
                        full = lambda t: {x[0] for x in sched[t]} >= S - {t}
                        return {t: (1 if h2h[t][0] == 1 else -1 if h2h[t][0] == 0 else 0) if full(t) else 0 for t in s}
                    steps.append(sweep)
                conf = lambda: {t: rec(t, lambda o: DIV[o][0] == DIV[t][0])[0] for t in s}
                com = lambda: {t: (lambda v: v[0] if not wild or v[1] >= 4 else None)(rec(t, lambda o: o in common)) for t in s}
                steps += [conf, com] if wild else [lambda: {t: rec(t, lambda o: DIV[o] == DIV[t])[0] for t in s}, com, conf]
                steps += [lambda: {t: strength(t, True) for t in s}, lambda: {t: strength(t, False) for t in s}]
                for st in steps:
                    k = cut(s, st())
                    if len(k) < len(s): s = k; break
                else: return rnd.choice(s)
            return s[0]
        def top(pool, wild):
            m = max(map(pct, pool)); return best([t for t in pool if pct(t) > m - 1e-9], wild)
        for c in 'AN':
            champs = {top([t for t in DIV if DIV[t] == d], False) for d in sorted(set(DIV.values())) if d[0] == c}
            for t in champs: won[t] += 1; made[t] += 1
            pool = [t for t in DIV if DIV[t][0] == c and t not in champs]
            for _k in range(3 if int(games[0]['season']) >= 2020 else 2): t = top(pool, True); made[t] += 1; pool.remove(t)
    return {t: [round(100 * made[t] / sims, 2), round(100 * won[t] / sims, 2)] for t in DIV}
