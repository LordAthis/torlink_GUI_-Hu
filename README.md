> **torlink-hu** is a small add-on for [torlink](https://github.com/baairon/torlink) by bairon. It does not copy or fork the code: it downloads the latest official `torlnk` from npm and adds a **Hungarian** translation and a **local web GUI** on top. Magyar nyelvű leírás a fájl végén: [Magyar változat](#magyar-változat).

<p align="center">
  <img src="https://git.bairon.dev/baairon/torlink/raw/branch/main/preview/splash.svg" alt="torlink, curated torrents straight from your terminal" style="max-width: 832px; width: 100%; height: auto;">
</p>

Finding a torrent these days sucks. One site is a minefield of fake download buttons. Another hides the real link under a popup that spawns two more tabs. And after all that, half the results are dead, zero seeders.

torlink is a torrent finder that lives in your terminal, with zero setup and nothing to configure. One search checks a short, curated list of reputable sources at once, and whatever you pick downloads straight to your computer. The files are yours, saved to your downloads folder.

## Get started

1. **Install Node** (from [nodejs.org](https://nodejs.org)), it's all torlink needs.
2. **Open your terminal.**
3. **Start it:**

   ```sh
   npx torlnk
   ```

That's the only thing you'll type. torlink opens straight to a search bar: search for what you want, paste in a magnet link or a bare infohash, drag a `.torrent` file from your file manager onto the window, or just press Enter on an empty box to browse the curated library. From there it's all keypresses, nothing to memorize, and `?` brings up the full list anytime.

## Finding something

Type what you're looking for and press Enter. Results stream in from every source as they answer, tagged with size and how many people are sharing each one, so you can see what'll come down fast. Arrow to a result and press `d` to save it, or press space on several rows and then `d` to download them together. `shift+d` picks a folder for the current result or marked batch.

<p align="center">
  <img src="https://git.bairon.dev/baairon/torlink/raw/branch/main/preview/browse.svg?v=1.10.0" alt="torlink's browse view with two results marked for a batch download" style="max-width: 832px; width: 100%; height: auto;">
</p>

## Your downloads

Active downloads sit up top with their progress, speed, and time left; when one finishes it drops into Recently downloaded just below, so the list stays tidy. Everything's still there when you come back, and anything interrupted picks up where it left off.

Downloads run in the background while you keep searching, so you can queue up as many as you want. They save to your downloads folder, and the Downloads pane keeps tabs on each one; press `o` anytime to change where that is, or use `shift+d` to send a result or marked batch somewhere else without changing the default. When something finishes it keeps seeding automatically so the next person can find it too, and the Seeding tab lets you pause or stop that anytime.

<p align="center">
  <img src="https://git.bairon.dev/baairon/torlink/raw/branch/main/preview/downloads.svg?v=1.10.0" alt="torlink's Downloads pane: live progress on top, recently downloaded below" style="max-width: 832px; width: 100%; height: auto;">
</p>

When a download comes with several videos or tracks, torlink drops a `playlist.m3u` into each folder holding more than one, so a course split into modules plays straight through in order. Run `torlnk --no-playlist` if you'd rather it didn't.

## What it searches

A short, hand-picked list of trusted sources:

| Category | Sources |
| --- | --- |
| Games | FitGirl |
| Movies | YTS, The Pirate Bay, BitTorrented |
| TV | EZTV, The Pirate Bay, BitTorrented |
| Anime | Nyaa, SubsPlease |

Games are the only category that can run code, so they come from FitGirl alone, a repacker with a long, trusted track record; everything else is plain video and subtitles. If a source is down, the search carries on without it, and torlink tells you which one is offline.

You can add your own indexers too. Point torlink at any search that answers with a feed, and its results show up beside the built-in sources, tagged with the name you gave it. `torlnk help config` shows how.

Indexers go in torlink's `config.json`. So does `"corners": "square"`, if you'd rather have square boxes than round ones.

## Headless

torlink also runs without the TUI, for servers and seedboxes:

    torlnk search "<query>" [--category games|movies|tv|anime]
                            print one JSON document of merged search results
    torlnk seed <path>    share files you already have
    torlnk watch <dir>    download anything dropped into a folder
    torlnk serve          take magnets over HTTP
    torlnk files          stream finished downloads over HTTP
    torlnk attach         keep the TUI alive across ssh sessions

Add `--daemon` to keep seed, watch, serve, or files running after you log out; `torlnk --help` has the full list of modes and flags.

### Sharing something of your own

Everything else starts with a torrent someone else made. `seed` goes the other way:

    torlnk seed ./album

It turns the folder into a torrent, saves `album.torrent` next to it, prints the magnet, and starts sharing right away. Send anyone the magnet and they pull the files from you.

### Driving it over HTTP

`serve` takes a magnet or a `.torrent` you already have:

    POST /add {"magnet":"magnet:?xt=..."}
    POST /add {"torrent":"<base64>"}

Either can carry a `seedTime` for that one torrent, in the same grammar as `--seed-time` (`"30d"`, `"2h"`; `0` means never stop). It wins over the daemon-wide flag, so a box that normally drops seeds after a couple of hours can keep one release alive for a month. Change it later, or on something already downloading, through the control endpoint; `GET /downloads` reports the limit and when it falls due (`seedUntil`):

    POST /control {"id":"<info hash>","action":"seed-time","seedTime":"30d"}

### Binding to a VPN or interface

If torrents should only ever leave through one interface, name it:

    torlnk serve --interface wg0 --peer-port 51413

Every peer, tracker, DHT and search socket is bound to that interface's IPv4 address, and the fixed peer port is the one to forward. If the interface drops, downloads and seeds pause instead of taking another route, and pick up on their own when it is back. The same flags work on `watch`, `seed` and the TUI, or as `TORLINK_INTERFACE`, `TORLINK_PEER_PORT` and `TORLINK_DHT_PORT`, with nothing new on screen. `serve` reports the state on `GET /network` and takes changes on `POST /network` without a restart. torlink knows nothing about any particular VPN, only the interface; `torlnk help network` has the details and limits.

## Contributing

To run or work on torlink locally:

1. Clone the repository and open the folder.
2. Install dependencies:
   ```sh
   npm install
   ```
3. Run the development version:
   ```sh
   npm run dev
   ```
   Or build it and run the bundled version:
   ```sh
   npm run build
   npx torlnk
   ```

Before opening a PR, skim [CONTRIBUTING.md](https://github.com/baairon/torlink/blob/main/CONTRIBUTING.md); it lays out the bar with examples from real merged PRs.

## Privacy

Your files stay on your disk, and nothing routes through a central server; torlink only talks to the torrent network directly. Once a download finishes it keeps seeding by default, sharing it back so the next person can find it just as easily. The network only works because people pass things along, and even a few minutes makes a real difference. If you'd rather not, opt out anytime: open the Seeding tab, press `p` to pause or stop any item, and press it again to pick it back up. Always your call.

---

## torlink-hu additions

What this add-on gives you, without maintaining a fork:

| Addition | What it is |
| --- | --- |
| **Local web GUI** | A dark, native-feeling interface in your browser, on `http://localhost:8101/`. Search all sources, download, pause, resume, stop seeding. Hungarian and English, switchable in the header. |
| **Hungarian TUI** | A build script that fetches the latest upstream source, applies a Hungarian translation table and builds the terminal app. |
| **Always current** | Nothing of torlink is copied here. `npm run update` pulls the newest official release. |

The GUI talks to the official headless modes: searches run through `torlnk search`, downloads go through the `torlnk serve` HTTP API. Everything stays on your machine.

### Install and run

Requires Node.js 22 or newer ([nodejs.org](https://nodejs.org)).

```sh
git clone https://github.com/LordAthis/torlink-hu
cd torlink-hu
npm run setup        # installs the latest torlnk
npm start            # http://localhost:8101/
```

Or just run `./start.sh` (Linux/macOS) or `start.cmd` (Windows): it installs on first run and opens your browser.

Update later with `npm run update`.

### Options

```text
node server.mjs [--port 8101] [--base /torlink] [--to <download folder>]
                [--api-port 9161] [--token <secret>] [--no-spawn] [--open]
```

- **Port and address.** The default is `8101`. Ports below 1024 (such as `101` or `80`) need administrator rights on Linux; on Linux you can allow Node to bind them with `sudo setcap 'cap_net_bind_service=+ep' "$(which node)"`. Windows allows them if nothing else uses the port.
- **`http://localhost/torlink/`**: run `node server.mjs --port 80 --base /torlink`. A bare `localhost/torlink` without a port can only work on port 80.
- **Local only.** The GUI binds to loopback, rejects foreign `Host` and `Origin` headers (DNS-rebinding and CSRF protection) and has no login. Do not expose it to a network.
- **Download folder.** `--to <folder>`, default `~/Downloads/torlink`.

### Hungarian terminal app (optional)

```sh
npm run tui-hu
node tui-hu/work/dist/cli.cjs
```

The script clones the current upstream into `tui-hu/work`, applies `tui-hu/translations.json` (exact string replacements) and builds it. If upstream rewords a string, the build tells you which entries were skipped; those lines simply stay in English. Pin a release with `--ref <tag>`.

### Layout

```text
server.mjs               GUI server (no dependencies)
public/                  the web interface (HTML, CSS, JS; HU/EN texts in app.js)
scripts/setup.mjs        install/update the official torlnk
scripts/build-tui-hu.mjs Hungarian TUI builder
tui-hu/translations.json translation table
```

### Disclaimer

Only download and share content you have the right to. The torlink project and this add-on are tools; what you use them for is your responsibility.

Thanks to [bairon](https://github.com/baairon) for torlink (MIT).

---

## Magyar változat

<a id="magyar-változat"></a>

> **torlink-hu**: kis kiegészítő a bairon által írt [torlink](https://github.com/baairon/torlink) projekthez. Nem másolja és nem forkolja a kódot: a legfrissebb hivatalos `torlnk`-et tölti le az npm-ről, és ráteszi a **magyar fordítást** meg egy **helyi webes felületet**.

Manapság torrentet találni borzalmas. Az egyik oldal hamis letöltés-gombok aknamezeje. A másik a valódi linket egy felugró ablak alá rejti, ami még két fület nyit. És mindezek után a találatok fele halott, nulla seederrel.

A torlink egy torrentkereső, ami a terminálodban él, beállítás nélkül. Egyetlen keresés egyszerre egy rövid, válogatott listányi megbízható forrást néz át, és amit kiválasztasz, közvetlenül a gépedre töltődik. A fájlok a tieid, a letöltések mappájába kerülnek.

### Első lépések

1. **Telepítsd a Node-ot** ([nodejs.org](https://nodejs.org)), a torlinknek csak ez kell.
2. **Nyiss egy terminált.**
3. **Indítsd el:**

   ```sh
   npx torlnk
   ```

Ez az egyetlen, amit be kell gépelned. A torlink egyből a keresősávval nyílik: kereshetsz, beilleszthetsz magnet-linket vagy csupasz infohash-t, ráhúzhatsz egy `.torrent` fájlt az ablakra, vagy üres mezőben Entert nyomva böngészheted a válogatott könyvtárat. Onnantól minden billentyűkkel megy, nincs mit megjegyezni, a `?` bármikor előhozza a teljes listát.

### Keresés

Írd be, mit keresel, és nyomj Entert. A találatok forrásonként érkeznek, ahogy válaszolnak, méret és megosztók száma mellett, így látszik, mi jön le gyorsan. Nyilakkal válassz, a `d` elmenti; több sorra is nyomhatsz szóközt, majd `d`-vel együtt töltheted le őket. A `shift+d` mappát választ az aktuális találatnak vagy a megjelölt csoportnak.

### Letöltések

Az aktív letöltések felül állnak haladással, sebességgel és hátralévő idővel; ha egy végez, a „Recently downloaded” részbe kerül, így a lista rendezett marad. Visszatérve minden megvan, a megszakadt letöltések ott folytatódnak, ahol abbamaradtak.

A letöltések a háttérben futnak, amíg keresel tovább, annyit sorba állíthatsz, amennyit akarsz. A letöltések mappájába mentenek, az `o` bármikor átállítja a helyét, a `shift+d` pedig az alapértelmezés módosítása nélkül küld valamit máshová. Ami elkészült, automatikusan megosztásra kerül, hogy más is megtalálja; a Seeding fül bármikor lehetővé teszi a szüneteltetést vagy leállítást.

Ha egy letöltés több videót vagy zeneszámot tartalmaz, a torlink `playlist.m3u` fájlt tesz minden olyan mappába, ahol egynél több van, így például a modulokra bontott tanfolyam sorban lejátszható. Ha nem kéred, használd a `torlnk --no-playlist` kapcsolót.

### Miben keres

Rövid, kézzel válogatott lista megbízható forrásokból:

| Kategória | Források |
| --- | --- |
| Játékok | FitGirl |
| Filmek | YTS, The Pirate Bay, BitTorrented |
| Sorozatok | EZTV, The Pirate Bay, BitTorrented |
| Anime | Nyaa, SubsPlease |

A játékok az egyetlen kategória, ami kódot futtathat, ezért csak a FitGirltől jönnek, aki régóta megbízható repacker; minden más sima videó és felirat. Ha egy forrás nem elérhető, a keresés nélküle folytatódik, és a torlink jelzi, melyik nem válaszolt.

Saját indexert is hozzáadhatsz: bármilyen keresőt, ami feeddel válaszol, a találatai a beépített források mellett jelennek meg az általad adott névvel. A `torlnk help config` megmutatja, hogyan.

Az indexerek a torlink `config.json` fájljába kerülnek. Ide jön a `"corners": "square"` is, ha kerek helyett szögletes kereteket szeretnél.

### Fej nélküli (headless) használat

A torlink a TUI nélkül is fut, szerverekhez és seedboxokhoz:

    torlnk search "<kérdés>" [--category games|movies|tv|anime]
                             egyetlen JSON dokumentumként írja ki az összevont találatokat
    torlnk seed <útvonal>  megosztja a már meglévő fájlokat
    torlnk watch <mappa>   letölt mindent, amit a mappába dobsz
    torlnk serve           magnetek fogadása HTTP-n
    torlnk files           a kész letöltések kiszolgálása HTTP-n
    torlnk attach          a TUI életben tartása ssh-munkamenetek között

A `--daemon` hozzáadásával a seed, watch, serve és files kijelentkezés után is fut; a `torlnk --help` megadja a módok és kapcsolók teljes listáját.

#### Saját tartalom megosztása

Minden más valaki más torrentjével indul. A `seed` fordítva működik:

    torlnk seed ./album

A mappából torrentet készít, az `album.torrent` fájlt mellé menti, kiírja a magnet-linket, és azonnal megosztja. Küldd el a magnetet bárkinek, és tőled húzza le a fájlokat.

#### Vezérlés HTTP-n

A `serve` magnetet vagy meglévő `.torrent` fájlt fogad:

    POST /add {"magnet":"magnet:?xt=..."}
    POST /add {"torrent":"<base64>"}

Mindkettő hordozhat `seedTime` értéket az adott torrentre, a `--seed-time` nyelvtanával (`"30d"`, `"2h"`; a `0` azt jelenti: sosem áll le). Ez felülírja a démon egészére szóló kapcsolót. Később, vagy már letöltés alatt álló torrentnél a vezérlő végponton át módosítható; a `GET /downloads` megadja a korlátot és a lejárat idejét (`seedUntil`):

    POST /control {"id":"<info hash>","action":"seed-time","seedTime":"30d"}

#### VPN-hez vagy interfészhez kötés

Ha a torrentforgalom csak egy interfészen mehet ki, nevezd meg:

    torlnk serve --interface wg0 --peer-port 51413

Minden peer-, tracker-, DHT- és keresési socket az interfész IPv4 címéhez kötődik, a rögzített peer-port az, amit továbbítani kell. Ha az interfész leesik, a letöltések és megosztások szünetelnek ahelyett, hogy más úton mennének, és visszatérésekor maguktól folytatódnak. Ugyanezek a kapcsolók működnek a `watch`, `seed` parancsokon és a TUI-n, vagy a `TORLINK_INTERFACE`, `TORLINK_PEER_PORT` és `TORLINK_DHT_PORT` környezeti változókkal. A `serve` a `GET /network` végponton jelenti az állapotot, a `POST /network` újraindítás nélkül fogad módosítást. A torlink semmit sem tud egyes VPN-ekről, csak az interfészt ismeri; részletek és korlátok: `torlnk help network`.

### Közreműködés

A torlink helyi futtatása vagy fejlesztése: klónozd az [upstream tárolót](https://github.com/baairon/torlink), telepítsd a függőségeket (`npm install`), majd `npm run dev`, vagy `npm run build` és `npx torlnk`. PR előtt olvasd el az upstream [CONTRIBUTING.md](https://github.com/baairon/torlink/blob/main/CONTRIBUTING.md) fájlt.

### Adatvédelem

A fájljaid a lemezeden maradnak, semmi nem megy át központi szerveren; a torlink közvetlenül a torrenthálózattal beszél. Egy letöltés befejezése után alapból megosztja, hogy a következő ember is ugyanilyen könnyen megtalálja. A hálózat csak azért működik, mert az emberek továbbadják, és pár perc is sokat számít. Ha nem szeretnéd, bármikor kiléphetsz: a Seeding fülön a `p` szünetelteti vagy leállítja az adott elemet, újabb `p` újra elindítja. Mindig a te döntésed.

---

### torlink-hu kiegészítések

Amit ez a kiegészítő ad, forkolás és karbantartás nélkül:

| Kiegészítés | Mi ez |
| --- | --- |
| **Helyi webes felület** | Sötét, natív hatású felület a böngészőben, a `http://localhost:8101/` címen. Keresés minden forrásban, letöltés, szünet, folytatás, megosztás leállítása. Magyar és angol nyelv, a fejlécben váltható. |
| **Magyar TUI** | Build-szkript, ami lehúzza a legfrissebb upstream forrást, ráteszi a magyar fordítási táblát, és megépíti a terminálos appot. |
| **Mindig friss** | A torlinkből semmi nincs itt lemásolva. Az `npm run update` a legújabb hivatalos kiadást húzza le. |

A felület a hivatalos headless módokat használja: a keresés a `torlnk search`-ön, a letöltés a `torlnk serve` HTTP API-n megy át. Minden a te gépeden marad.

#### Telepítés és indítás

Node.js 22 vagy újabb kell ([nodejs.org](https://nodejs.org)).

```sh
git clone https://github.com/LordAthis/torlink-hu
cd torlink-hu
npm run setup        # telepíti a legfrissebb torlnk-et
npm start            # http://localhost:8101/
```

Vagy futtasd a `./start.sh` (Linux/macOS) vagy `start.cmd` (Windows) fájlt: első indításkor telepít, és megnyitja a böngészőt.

Frissítés később: `npm run update`.

#### Kapcsolók

```text
node server.mjs [--port 8101] [--base /torlink] [--to <letöltési mappa>]
                [--api-port 9161] [--token <titok>] [--no-spawn] [--open]
```

- **Port.** Alapértelmezetten `8101`. Az 1024 alatti portokhoz (pl. `101`, `80`) Linuxon rendszergazdai jog kell; Linuxon a Node-nak megadható: `sudo setcap 'cap_net_bind_service=+ep' "$(which node)"`. Windowson működik, ha más nem használja a portot.
- **`http://localhost/torlink/`**: `node server.mjs --port 80 --base /torlink`. Port nélküli `localhost/torlink` csak a 80-as porton lehetséges.
- **Csak helyben.** A felület csak loopback címre köt, idegen `Host` és `Origin` fejlécet elutasít (DNS-rebinding és CSRF védelem), belépés nincs. Ne tedd elérhetővé hálózaton.
- **Letöltési mappa.** `--to <mappa>`, alapértelmezetten `~/Downloads/torlink`.

#### Magyar terminálos app (opcionális)

```sh
npm run tui-hu
node tui-hu/work/dist/cli.cjs
```

A szkript a jelenlegi upstreamet `tui-hu/work` alá klónozza, alkalmazza a `tui-hu/translations.json` fájlt (pontos szövegcserék), és megépíti. Ha az upstream átfogalmaz egy szöveget, a build jelzi, mely tételek maradtak ki; ezek egyszerűen angolul maradnak. Adott kiadásra rögzíthető: `--ref <tag>`.

#### Felépítés

```text
server.mjs               a felület szervere (függőség nélkül)
public/                  a webes felület (HTML, CSS, JS; HU/EN szövegek: app.js)
scripts/setup.mjs        a hivatalos torlnk telepítése/frissítése
scripts/build-tui-hu.mjs magyar TUI építő
tui-hu/translations.json fordítási tábla
```

#### Jogi nyilatkozat

Csak olyan tartalmat tölts le és ossz meg, amelyhez jogod van. A torlink és ez a kiegészítő eszköz; a használatáért te felelsz.

Köszönet [bairon](https://github.com/baairon)-nak a torlinkért (MIT).
