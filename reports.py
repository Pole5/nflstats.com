"""Write reports/wN.json: a game report for every finished game, built only from play-by-play and box-score data."""
import csv, gzip, io, json, os, urllib.request, collections
B = 'https://github.com/nflverse/nflverse-data/releases/download/'
NICK = dict(x.split(':') for x in 'ARI:Cardinals ATL:Falcons BAL:Ravens BUF:Bills CAR:Panthers CHI:Bears CIN:Bengals CLE:Browns DAL:Cowboys DEN:Broncos DET:Lions GB:Packers HOU:Texans IND:Colts JAX:Jaguars KC:Chiefs LA:Rams LAC:Chargers LV:Raiders MIA:Dolphins MIN:Vikings NE:Patriots NO:Saints NYG:Giants NYJ:Jets PHI:Eagles PIT:Steelers SEA:Seahawks SF:49ers TB:Buccaneers TEN:Titans WAS:Commanders'.split())
F = lambda r, k: float(r.get(k) or 0)
I = lambda r, k: int(F(r, k))
OLD = {'OAK': 'LV', 'SD': 'LAC', 'STL': 'LA'}
COLS = ('game_id qtr time total_home_score total_away_score extra_point_result two_point_conv_result two_point_attempt defensive_two_point_conv wpa play_type posteam down ydstogo goal_to_go '
        'yards_gained touchdown td_team td_player_id td_player_name field_goal_result kick_distance kicker_player_id kicker_player_name interception interception_player_id interception_player_name '
        'fumble_lost fumbled_1_team sack safety complete_pass passer_player_id passer_player_name receiver_player_id receiver_player_name rusher_player_id rusher_player_name '
        'first_down third_down_converted third_down_failed').split()
def fetch(u): return urllib.request.urlopen(u, timeout=180).read()
def ordq(q): return {1:'1st quarter',2:'2nd quarter',3:'3rd quarter',4:'4th quarter'}.get(q, 'overtime')
def plural(n, w): return f"{n} {w}{'' if n == 1 else 's'}"
def nice(l): return l[0] if len(l) == 1 else ', '.join(l[:-1]) + ' and ' + l[-1]

def build(season, games, D, single=None):
    try:
        raw = gzip.GzipFile(fileobj=io.BytesIO(fetch(f'{B}pbp/play_by_play_{season}.csv.gz')))
        weekly = list(csv.DictReader(io.StringIO(fetch(f'{B}stats_player/stats_player_week_{season}.csv').decode())))
    except urllib.error.HTTPError as e:
        print('no play-by-play yet:', e); return
    names = {r['player_id']: r['player_display_name'] for r in weekly}
    box = collections.defaultdict(list)
    for r in weekly: box[r['game_id']].append(r)
    plays = collections.defaultdict(list)
    rows = csv.reader(io.TextIOWrapper(raw, 'utf-8')); head = next(rows); ix = [(c, head.index(c)) for c in COLS]
    for x in rows:
        r = {c: x[i] for c, i in ix}
        for k in ('posteam', 'td_team', 'fumbled_1_team'): r[k] = OLD.get(r[k], r[k])
        plays[r['game_id']].append(r)
    for r in weekly: r['team'] = OLD.get(r['team'], r['team'])
    rec, weeks, bad = collections.defaultdict(lambda: [0,0,0]), collections.defaultdict(dict), []
    for g in games:
        if g['home_score'] == '': continue
        h, a, hs, as_ = g['home_team'], g['away_team'], int(g['home_score']), int(g['away_score'])
        if g['game_type'] == 'REG':
            for t, d in ((h, hs-as_), (a, as_-hs)): rec[t][0 if d > 0 else 1 if d < 0 else 2] += 1
        ps = plays.get(g['game_id'])
        if not ps: bad.append((g['game_id'], 'no plays')); continue
        r = report(g, ps, box[g['game_id']], names, rec)
        if r['score'][-1][3:5] != [as_, hs] if r['score'] else as_ + hs: bad.append((g['game_id'], 'score mismatch', r['score'][-1:] ))
        weeks[int(g['week'])][g['game_id']] = r
    if single:
        json.dump({k: v for x in weeks.values() for k, v in x.items()}, open(single, 'w'), ensure_ascii=False, separators=(',',':'))
        return sum(map(len, weeks.values())), bad
    os.makedirs(os.path.join(D, 'reports'), exist_ok=True)
    for w, x in weeks.items(): json.dump(x, open(os.path.join(D, 'reports', f'w{w}.json'), 'w'), ensure_ascii=False, separators=(',',':'))
    print('reports', sum(map(len, weeks.values())), 'latest week', max(weeks, default=None), 'problems', bad)

def describe(p, names):
    n = lambda k: names.get(p[k + '_id']) or p[k + '_name']
    y = I(p, 'yards_gained'); td = p['touchdown'] == '1'; t = p['play_type']
    ret = td and p['td_team'] and p['td_team'] != p['posteam']
    who = n('td_player') if td else ''
    if p['field_goal_result']:
        d = I(p, 'kick_distance')
        if ret: return f"{who} returned a field goal try for a touchdown"
        return f"{n('kicker_player')} {d}-yard field goal" + ('' if p['field_goal_result'] == 'made' else f" {p['field_goal_result']}")
    if t in ('kickoff', 'punt'):
        return f"{who} {t} return touchdown" if td else f"Fumble on the {t} return" if p['fumble_lost'] == '1' else ''
    if p['interception'] == '1': return f"{n('interception_player')} intercepted {n('passer_player')}" + (' and returned it for a touchdown' if td else '')
    if p['fumble_lost'] == '1': return (f"{who} fumble return touchdown" if ret else f"{NICK[p['posteam']]} lost a fumble")
    if p['sack'] == '1': return f"{n('passer_player')} sacked for a loss of {plural(-y,'yard')}" + (' (safety)' if p['safety'] == '1' else '')
    if td and ret: return f"{who} return touchdown"
    if p['safety'] == '1': return 'Safety'
    if p['passer_player_id'] and p['play_type'] == 'pass':
        if p['receiver_player_id'] and p['complete_pass'] == '1':
            return f"{n('passer_player')} {y}-yard {'touchdown pass' if td else 'completion'} to {n('receiver_player')}"
        return f"{n('passer_player')} incomplete pass" + (f" for {n('receiver_player')}" if p['receiver_player_id'] else '')
    if p['rusher_player_id']: return f"{n('rusher_player')} {y}-yard {'touchdown run' if td else 'run'}"
    return f"{who} touchdown" if td else ''

def report(g, ps, box, names, rec):
    h, a = g['home_team'], g['away_team']; hs, as_ = int(g['home_score']), int(g['away_score'])
    score, ph, pa, moments = [], 0, 0, []
    qs = {a: collections.Counter(), h: collections.Counter()}
    lead_changes, leader, deficit = 0, None, {a: 0, h: 0}
    for p in ps:
        if not p['total_home_score']: continue
        nh, na, q = I(p,'total_home_score'), I(p,'total_away_score'), I(p,'qtr')
        dh, da = nh - ph, na - pa
        if dh or da:
            qs[h][q] += dh; qs[a][q] += da
            t = h if dh > 0 else a
            conv = p['extra_point_result'] or p['two_point_conv_result'] or p['two_point_attempt'] == '1' or p['defensive_two_point_conv'] == '1'
            if conv and score: score[-1][3:5] = [na, nh]
            else: score.append([q, p['time'].lstrip('0') if not p['time'].startswith('00') else p['time'][1:], t, na, nh, describe(p, names)])
            ph, pa = nh, na
        if p['wpa'] and p['play_type'] in ('pass','run','field_goal','punt','kickoff') and p['posteam']:
            moments.append((abs(F(p,'wpa')), p, na - da, nh - dh))
    for s in score:
        l = a if s[3] > s[4] else h if s[4] > s[3] else None
        if l and leader and l != leader: lead_changes += 1
        if l: leader = l
        deficit[h] = max(deficit[h], s[3]-s[4]); deficit[a] = max(deficit[a], s[4]-s[3])
    big = []
    for w, p, na, nh in sorted(moments, key=lambda m: -m[0]):
        text = describe(p, names)
        if not text or len(big) == 4: continue
        t = p['posteam']; m = (nh - na) * (1 if t == h else -1)
        gain = t if F(p,'wpa') > 0 else (a if t == h else h)
        dn = I(p,'down'); sit = f"{['','1st','2nd','3rd','4th'][dn]} and {'goal' if p['goal_to_go'] == '1' else I(p,'ydstogo')}, " if dn else ''
        clock = p['time'].lstrip('0') if not p['time'].startswith('00') else p['time'][1:]
        big.append([I(p,'qtr'), clock, gain, text, f"{NICK[t]} ball, {sit}{'tied' if m == 0 else ('up ' if m > 0 else 'down ') + str(abs(m))}", round(w*100)])
    turn = big[0] if big else None
    big.sort(key=lambda b: (b[0], -int(b[1].split(':')[0] or 0)*60 - int(b[1].split(':')[1])))
    # box score
    st = {}
    for t in (a, h):
        o = [p for p in ps if p['posteam'] == t]
        run = [p for p in o if p['play_type'] in ('run','qb_kneel')]; pas = [p for p in o if p['play_type'] in ('pass','qb_spike')]
        ry, py = sum(I(p,'yards_gained') for p in run), sum(I(p,'yards_gained') for p in pas)
        to = sum(p['interception'] == '1' for p in o) + sum(p['fumble_lost'] == '1' and p['fumbled_1_team'] == t for p in ps)
        c, x = sum(p['third_down_converted'] == '1' for p in o), sum(p['third_down_failed'] == '1' for p in o)
        st[t] = [ry + py, py, ry, sum(p['first_down'] == '1' for p in o), f"{c} of {c+x}", to, sum(p['sack'] == '1' for p in o)]
    stars = {}
    for t in (a, h):
        b = [r for r in box if r['team'] == t]; out = []
        for k in ('passing','rushing','receiving'):
            if not b: break
            r = max(b, key=lambda r: F(r, k+'_yards'))
            if F(r, k+'_yards') <= 0: continue
            v = f"{I(r,'completions')} of {I(r,'attempts')}, {I(r,'passing_yards')} yards, {I(r,'passing_tds')} TD, {I(r,'passing_interceptions')} INT" if k == 'passing' else \
                f"{plural(I(r,'carries'),'carry').replace('carrys','carries')}, {I(r,'rushing_yards')} yards, {I(r,'rushing_tds')} TD" if k == 'rushing' else \
                f"{plural(I(r,'receptions'),'catch').replace('catchs','catches')}, {I(r,'receiving_yards')} yards, {I(r,'receiving_tds')} TD"
            out.append([r['player_display_name'], k, v, I(r,k+'_yards'), I(r,k+'_tds')])
        stars[t] = out
    # story
    R = lambda t: '-'.join(map(str, rec[t] if rec[t][2] else rec[t][:2]))
    story = []; reg = g['game_type'] == 'REG'; ot = ' in overtime' if g['overtime'] == '1' else ''
    if hs == as_:
        story.append(f"The {NICK[a]} and {NICK[h]} finished tied {as_}–{hs}{ot} at {g['stadium']}." + (f" The {NICK[a]} are {R(a)} and the {NICK[h]} are {R(h)}." if reg else ''))
        w = None
    else:
        w, l, ws, ls = (h, a, hs, as_) if hs > as_ else (a, h, as_, hs)
        m = ws - ls; verb = 'edged' if m <= 3 else 'routed' if m >= 21 else 'beat'
        story.append(f"The {NICK[w]} {verb} the {NICK[l]} {ws}–{ls}{ot} at {g['stadium']}." + (f" That moved the {NICK[w]} to {R(w)} and dropped the {NICK[l]} to {R(l)}." if reg else ''))
    half = [sum(qs[t][q] for q in (1,2)) for t in (a, h)]
    s = f"It was {half[0]}–{half[1]} at halftime" if half[0] == half[1] else f"The {NICK[a if half[0] > half[1] else h]} led {max(half)}–{min(half)} at halftime"
    if w and deficit[w] >= 7: same = s.startswith(f'The {NICK[w]} led'); s += f", and {'they' if same else 'the ' + NICK[w]} came back from {deficit[w]} points down"
    elif w and deficit[w] == 0: s += " and never trailed" if s.startswith(f'The {NICK[w]} led') else f", and the {NICK[w]} never trailed"
    elif lead_changes >= 3: s += f", and the lead changed hands {lead_changes} times"
    story.append(s + '.')
    if w:
        tops = []
        for n, k, v, y, td in stars[w]:
            tops.append(f"{n} {'threw' if k == 'passing' else 'ran' if k == 'rushing' else 'had'} {'for ' if k != 'receiving' else ''}{y} {'receiving ' if k == 'receiving' else ''}yards" + (f" and {plural(td,'touchdown')}" if td else ''))
        if tops: story.append('; '.join(tops) + '.')
    if turn: story.append(f"The biggest swing came with {turn[1]} left in {'overtime' if turn[0] > 4 else 'the ' + ordq(turn[0])}: {turn[3].rstrip('.')}. It raised the {NICK[turn[2]]}' chance of winning by {turn[5]} points.")
    if g['spread_line'] != '':
        sp = float(g['spread_line']); d = hs - as_ - sp; fav = h if sp > 0 else a; tot = hs + as_; tl = float(g['total_line'] or 0)
        c = 'The spread was a push' if d == 0 else f"The {NICK[h if d > 0 else a]} covered" + (f" ({NICK[fav]} {-abs(sp):g})" if sp else " (pick 'em)")
        if tl: c += f", and the {tot} total points {'matched' if tot == tl else 'went over' if tot > tl else 'stayed under'} the {tl:g} total"
        story.append(c + '.')
    if 'WAS' in (a, h) and NICK['WAS'] == 'Washington':
        story = [x.replace('the Washington ', 'Washington ').replace('The Washington ', 'Washington ').replace("the Washington' ", "Washington's ") for x in story]
    nq = max([4, 5 if g['overtime'] == '1' else 4] + [q for t in qs for q in qs[t]])
    return dict(story=story, q=[[qs[t][i] for i in range(1, nq+1)] for t in (a, h)], score=score, big=big, stats=[st[a], st[h]], stars=[[x[:3] for x in stars[t]] for t in (a, h)])
