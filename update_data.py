"""Rebuild data.json from public nflverse data. Keeps TV listings already saved; add new ones to tv.json."""
import csv, io, json, os, sys, urllib.request, datetime
import playoffs, reports
from reports import OLD
D = os.path.dirname(os.path.abspath(__file__))
def get(u):
    return list(csv.DictReader(io.StringIO(urllib.request.urlopen(u, timeout=90).read().decode())))
allg = get('https://github.com/nflverse/nflverse-data/releases/download/schedules/games.csv')
season = max(r['season'] for r in allg)
g = [r for r in allg if r['season'] == season]
cols = 'game_id week game_type gameday gametime away_team away_score home_team home_score spread_line away_spread_odds home_spread_odds total_line over_odds under_odds away_moneyline home_moneyline overtime stadium roof away_qb_name home_qb_name location'.split()
f = lambda r, k: float(r.get(k) or 0)
KINDS = [('Passing yards','passing_yards','passing_tds','TD'),('Rushing yards','rushing_yards','rushing_tds','TD'),
    ('Receiving yards','receiving_yards','receiving_tds','TD'),('Touchdown passes','passing_tds','passing_interceptions','INT'),
    ('Sacks','def_sacks','def_qb_hits','QB hits'),('Interceptions','def_interceptions','def_pass_defended','passes defended')]
def lead(s):
    return [[t, [[r['player_display_name'], OLD.get(r['recent_team'], r['recent_team']), r['position'], f(r,k), int(f(r,x)), lab] for r in sorted(s, key=lambda r: (-f(r,k), -f(r,x)))[:8]]] for t, k, x, lab in KINDS]
STATS = 'https://github.com/nflverse/nflverse-data/releases/download/stats_player/stats_player_reg_%s.csv'
def past(y):
    """Write one finished season to seasons/Y.json and seasons/Y-reports.json"""
    g = [dict(r, home_team=OLD.get(r['home_team'], r['home_team']), away_team=OLD.get(r['away_team'], r['away_team'])) for r in allg if r['season'] == str(y) and r['home_score'] != '']
    if y < 2022: reports.NICK['WAS'] = 'Washington'
    os.makedirs(os.path.join(D, 'seasons'), exist_ok=True)
    n, bad = reports.build(str(y), g, D, os.path.join(D, 'seasons', f'{y}-reports.json'))
    out = dict(season=str(y), past=True, cols=cols, games=[[r[c] for c in cols] for r in g], leaders=lead(get(STATS % y)), tv={}, previews={}, watch={}, players={}, playoffs=playoffs.chances(g))
    json.dump(out, open(os.path.join(D, 'seasons', f'{y}.json'), 'w'), ensure_ascii=False, separators=(',',':'))
    # compare calculated playoff teams with the teams that really played in them
    real = {t for r in g if r['game_type'] != 'REG' for t in (r['home_team'], r['away_team'])}; calc = {t for t, v in out['playoffs'].items() if v[0] == 100}
    return y, len(g), n, bad, sorted(real ^ calc)
if __name__ == '__main__' and len(sys.argv) > 1:   # python3 update_data.py 2002 2025 rebuilds past seasons
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(past, range(int(sys.argv[1]), int(sys.argv[2]) + 1)): print(*r, flush=True)
    sys.exit()
leaders = []
try:
    s = get(STATS % season); leaders = lead(s)
except urllib.error.HTTPError as e:
    print('no player stats yet:', e)
load = lambda n: json.load(open(os.path.join(D, n))) if os.path.exists(os.path.join(D, n)) else {}
tv, previews = load('tv.json'), load('previews.json')
assert len(g) >= 272, 'schedule looks incomplete'
# Season lines for players to watch: listed QBs, plus each team's top rusher, receiver and pass rusher
def sline(r):
    p = r['position']
    if p == 'QB': return f"{int(f(r,'passing_yards')):,} pass yards, {int(f(r,'passing_tds'))} TD, {int(f(r,'passing_interceptions'))} INT"
    if f(r,'def_sacks') and not f(r,'receptions') and not f(r,'carries'): return f"{f(r,'def_sacks'):g} sacks, {int(f(r,'def_qb_hits'))} QB hits"
    k = 'rushing' if f(r,'rushing_yards') > f(r,'receiving_yards') else 'receiving'
    return f"{int(f(r,k+'_yards')):,} {k} yards, {int(f(r,k+'_tds'))} TD"
watch, players = {}, {}
if leaders:
    for t in {r['recent_team'] for r in s if r['recent_team']}:
        ts = [r for r in s if r['recent_team'] == t]
        watch[t] = [max((r for r in ts if r['position'] != 'QB'), key=lambda r: f(r,k))['player_display_name'] for k in ('rushing_yards','receiving_yards','def_sacks')]
        for r in ts:
            if r['position'] == 'QB' or r['player_display_name'] in watch[t]: players[r['player_display_name'] + '|' + t] = [r['position'], sline(r)]
done = set(load('data.json').get('seasons', [])) | {int(x[:4]) for x in (os.listdir(os.path.join(D, 'seasons')) if os.path.isdir(os.path.join(D, 'seasons')) else []) if len(x) == 9}
if int(season) - 1 not in done: print('archived', past(int(season) - 1)); done.add(int(season) - 1); reports.NICK['WAS'] = 'Commanders'
odds = playoffs.chances(g)
assert not odds or abs(sum(v[0] for v in odds.values()) - 1400) < 1, 'playoff odds should fill 14 places'
out = dict(season=season, seasons=sorted(done, reverse=True), updated=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
           cols=cols, games=[[r[c] for c in cols] for r in g], leaders=leaders, tv={k:v for k,v in tv.items() if k.startswith(season)},
           previews={k:v for k,v in previews.items() if k.startswith(season)}, playoffs=odds, watch=watch, players=players)
json.dump(out, open(os.path.join(D, 'data.json'), 'w'), ensure_ascii=False, separators=(',',':'))
open_ = [r for r in g if r['home_score'] == '']
print(season, 'played', len(g)-len(open_), 'next week', open_[0]['week'] if open_ else None, [r['game_id'] for r in open_ if r['week']==open_[0]['week'] and r['game_id'] not in tv])

reports.build(season, g, D)
