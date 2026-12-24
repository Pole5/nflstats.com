# nflstats.com
A site with easy to use tools to get all the latest NFL knowledge and odds

A football scores, odds and game report site. It is plain HTML, so any web host can serve it.

## Put it online with GitHub Pages
1. Create a public repository on github.com and upload everything in this folder, including the hidden `.github` folder. The branch must be called `main`.
2. In the repository, open Settings, then Pages. Under Source, choose GitHub Actions.
3. Open the Actions tab, choose "Update and publish site", and press Run workflow. The finished run shows your web address.

It then updates every Tuesday. To change that, edit the `cron` line in `.github/workflows/update.yml`.

## Edit by hand
- `tv.json`: TV channels, by game ID
- `previews.json`: analyst picks and news notes, by game ID

After an edit, the site rebuilds by itself.

## Past seasons
The `seasons` folder holds 2002 onward. A finished season is added by itself when the next one starts. To rebuild them: `python3 update_data.py 2002 2025`.

## Run it on your computer
`python3 update_data.py`, then `python3 -m http.server`, then open http://localhost:8000. Opening index.html by double-clicking will not work, because browsers block it from loading the data files.

Team names are trademarks of their owners and are used only to identify teams. No logos, photos or team artwork are included. Data from nflverse (CC BY 4.0): keep the credit in the footer.
