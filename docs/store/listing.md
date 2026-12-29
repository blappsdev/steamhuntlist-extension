# Store listings

What to fill in on the Chrome Web Store and Firefox Add-ons. When something here changes, check that <https://steamhuntlist.com/privacy> and the main README still say the same.

## Both stores

**Name:** SteamHuntList

**Short description** (Chrome takes it from the manifest):

> Shows on Steam's store and wishlist pages what stands in the way of 100% achievements.

**Full description:**

> See what stands in the way of 100% before you buy a game.
>
> SteamHuntList adds a small panel to a game's page in the Steam store, with a label and the reasons for it:
>
> - achievements nobody can unlock anymore
> - multiplayer achievements, and how many people still play
> - achievements that need paid DLC
> - games that keep adding achievements
> - ones you can miss, that depend on your choices, or that only unlock at certain times
> - how long it takes to get them all
>
> The label is 100% friendly, Caution, Hard or Not possible. A bar shows how many achievements each problem affects, and a link opens the full list on steamhuntlist.com.
>
> On wishlists, every game gets its label below the title, so you can compare them at a glance.
>
> PRIVACY
> You don't need an account, and there are no ads or analytics. The extension only runs on store and wishlist pages. It sends the ids of the games it labels to steamhuntlist.com, and never your account or whose wishlist it is.
>
> OPEN SOURCE
> Read the code or report a problem at https://github.com/blappsdev/steamhuntlist-extension
>
> SteamHuntList is a fan project. It isn't affiliated with or endorsed by Valve, Steam or SteamHunters.

| Field          | Value                                                                                   |
| -------------- | --------------------------------------------------------------------------------------- |
| Website        | <https://steamhuntlist.com>                                                             |
| Support email  | `support@steamhuntlist.com`                                                             |
| Support site   | <https://github.com/blappsdev/steamhuntlist-extension/issues>                           |
| Privacy policy | <https://steamhuntlist.com/privacy>                                                     |
| Language       | English                                                                                 |
| Category       | Games, or the closest one                                                               |
| Screenshots    | `store-550.png`, `wishlist.png`, `store-209000.png`, `store-1145360.png`, in that order |

## Chrome Web Store

Upload `zips/steamhuntlist-chrome-<version>.zip`. The store icon is `public/icons/128.png`, the small promo tile `promo-440x280.png`.

**Single purpose:**

> Shows how hard a game's achievements make it to reach 100%, on that game's Steam store page and on Steam wishlists.

**Why it needs access to these pages** (`store.steampowered.com/app/*` and `store.steampowered.com/wishlist/*`):

> The extension adds its label to these pages, and reads which games are on them so it can ask steamhuntlist.com for their labels. It runs on no other pages.

**Remote code:** No. All its code is in the package. What it gets from steamhuntlist.com is data, shown as text.

**Data it collects:**

- **Web history:** yes. The id of the game whose store page is open is sent, to get its label.
- **Website content:** yes. The ids of the games around what's on screen on a wishlist are sent, to get their labels.
- **Location:** yes, if the form counts an IP address as location. Our server's log keeps the IP address of each request for up to 7 days, against abuse and to fix problems. We don't work out where anyone is.
- Everything else: no.

All three statements below that are true: the data isn't sold, isn't used for anything but the labels and keeping the site running, and isn't used for credit or lending.

## Firefox Add-ons

Upload `zips/steamhuntlist-firefox-<version>.zip`, to be listed on the site. The license is BSD 3-Clause. What it collects is in the manifest: browsing activity and website content.

**Source code:** yes, it's needed, as `content.js` is bundled. Upload the zip GitHub makes of the release's commit (**Code**, then **Download ZIP**).

**Notes for reviewers:**

> content.js is bundled with Vite from the TypeScript in src/, and isn't minified. To build it, with Node.js 22 or newer and npm:
>
> npm ci
> npm run build
>
> The result is in dist-firefox/. We compared a build with Node.js 24 on Linux with ours, and the files were identical.
>
> To test it without an account, open https://store.steampowered.com/app/620/ and look for the SteamHuntList panel in the right column.
>
> It needs access to steamhuntlist.com because Firefox blocks a content script's calls from Steam's pages. The background script makes them instead (src/siteCalls.ts). The only address it calls is https://steamhuntlist.com/api/rating/<app id>.
