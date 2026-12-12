# Canopy Clash

A lightweight, original browser arena game: swing by planting hands, fling yourself off walls, and tag or evade four simple AI apes. All visuals are drawn from canvas primitives; there are no external assets, libraries, or network dependencies.

## Run
- **Locally:** unzip the project and open `index.html` in a current browser. If your browser blocks local files, run `python3 -m http.server 8000` from this folder and open `http://localhost:8000`.
- **Cloudflare Pages:** upload this folder (with `index.html` at its top level) as a static site; no build command or output folder is needed.
- **Controls:** desktop: click-drag in the left/right half to plant a hand, release to let go, WASD/arrow keys to pump. Phone: drag with either thumb to plant hands; use the on-screen buttons for a new round and avatar color. Touching the IT ape passes the tag; survive while not IT to build your score.

## Android wrapping
For a Capacitor wrapper, install Node.js and Android Studio, initialize Capacitor in a copy of this folder (`npm init @capacitor/app`, then configure the web asset directory to this folder or copy these files into `www/`), add Android with `npx cap add android`, sync with `npx cap sync android`, and open with `npx cap open android`. Keep `index.html` and its local assets together; this game currently has no external asset dependencies. A minimal Android WebView wrapper can also load the packaged `index.html` from app assets.
