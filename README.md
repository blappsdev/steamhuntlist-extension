# SteamHuntList extension

Shows on Steam's store and wishlist pages what stands in the way of 100% achievements: ones nobody can unlock anymore, multiplayer ones that few people play, paid DLC, and more. For Chrome, Edge and Firefox.

It gets its labels from [steamhuntlist.com](https://steamhuntlist.com). **Not in the browser stores yet:** until then, build it yourself.

![The panel on Left 4 Dead 2's store page: the label Hard, the reasons for it and a bar of its achievements.](docs/store.webp)

![Three games on a Steam wishlist, labeled 100% friendly, Caution and Not possible below their titles.](docs/wishlist.webp)

## What it can see and send

- It only runs on `store.steampowered.com/app/*` and `store.steampowered.com/wishlist/*` ([`manifest.json`](public/manifest.json)).
- It sends one thing: the id of the game whose page is open, or of the games around what's on screen on a wishlist, to `https://steamhuntlist.com/api/rating/<app id>`. All its calls are in [`siteCalls.ts`](src/siteCalls.ts).
- It never reads or sends your Steam account, or whose wishlist it is.
- It has no ads or analytics, saves nothing, and loads no code from elsewhere.
- In Chrome and Edge it asks for no permissions besides those pages. In Firefox it also needs access to steamhuntlist.com, as Firefox blocks the calls from Steam's pages otherwise ([`firefoxManifest.ts`](firefoxManifest.ts)).

The build isn't minified, so you can read `content.js` in the installed extension too.

## Build it yourself

You need Node.js 22 or newer.

```bash
npm ci
npm run build
```

Chrome's version is then in `dist`, Firefox's in `dist-firefox`. The same commit always gives the same files, so you can compare them with what a store installed.

- **Chrome and Edge:** open `chrome://extensions` or `edge://extensions`, turn on developer mode, choose **Load unpacked** and pick `dist`.
- **Firefox:** open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and pick `dist-firefox/manifest.json`. It's gone after a restart.

## Contributing

Issues and pull requests are welcome. Before opening one, run:

```bash
npm run format
npm run lint
npm run typecheck
npm test
```

`npm run dev` builds again on every change, and asks a site on `http://localhost:3000` instead. The site itself isn't open source, so the tests are the easiest way to try a change: they run against pages like Steam's.

How a game gets its label is decided on the site, not in here.

### Making a release

Raise `version` in `public/manifest.json`, then run `npm run zip`. It writes a file for each store to `zips/`. The texts and images of the store pages are in [`docs/store`](docs/store/listing.md).

## License

[BSD 3-Clause](LICENSE). SteamHuntList isn't affiliated with Valve, Steam or SteamHunters.
