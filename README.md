# Twitch clip player for OBS

Plays random Twitch clips of your channel on your BRB or starting soon screen, one after the other. Or a friend's clip when a mod types `!so name`. Free, MIT, one browser source, no login.

![A be right back screen that plays one clip after the other](demo.gif)

The streams in the picture are our own cartoons.

## Quick start

1. In OBS, open the scene, click **+** under **Sources** and choose **Browser**.
2. Paste this as **URL**, with your own channel at the end:
   ```
   https://clipsie.app/clip-player?c=yourchannel
   ```
3. Set the width to 1280 and the height to 780.
4. Tick **Control audio via OBS**. For a break screen, also tick **Shutdown source when not visible**.

You want to choose the settings and see a preview? [Use the settings page](https://clipsie.app/tools/twitch-clip-player).

## Options

Add them to the address with `&`.

| Option | What it does | Values | Without it |
| --- | --- | --- | --- |
| `c` | Your Twitch channel | name | needed |
| `o` | Order | `random`, `top` (most viewed first), `new` (newest first) | `random` |
| `d` | Clips from the last days | `7` `30` `90`, `0` for all time | `0` |
| `m` | Shoutouts instead of a break screen | `so` | break screen |

Example: the newest clips of the last month, newest first: `?c=yourchannel&o=new&d=30`

## Shoutouts

With `&m=so` the source stays invisible until you or a mod type `!so name` or `!shoutout name` in your chat. Then one of the 20 most viewed clips of that channel from the last 90 days plays, or an older one if there is none.

You also want a clip on every raid, a card with picture and game, and different looks? Take the [Twitch shoutout clip player](https://github.com/clipsie-app/twitch-shoutout-clip-player).

Save all your clips as MP4 files at once: [clipsie.app/tools/download-all-twitch-clips](https://clipsie.app/tools/download-all-twitch-clips), free, without an account.

## How it works

- The page asks clipsie.app for the list of clips, because Twitch's API needs a key. It uses up to 100 of the most viewed clips of the time you chose.
- The clips run in Twitch's own player, each to its end. Below it you see the title and who clipped it.
- After the last clip it gets a fresh list and starts again.
- For shoutouts it reads the public Twitch chat without an account.

## Host it yourself

You need [Node.js](https://nodejs.org) 18 or newer. There is nothing to install or build.

```
git clone https://github.com/clipsie-app/twitch-clip-player
cd twitch-clip-player
node server.mjs
```

Open `http://localhost:8080`, choose your settings and copy the address into OBS. Keep the server running while you stream.

- `server.mjs` shows the files and passes the question for clips on to clipsie.app. It sends the name of the channel and the number of days, nothing else.
- You have your own Twitch key? Answer `/api/clip-list` yourself. `js/core.js` says what the answer looks like.
- The small line `clipsie.app/player` under the clip is in `player.html`. In your own copy you can change it or take it out.

### Only the clips you choose

Put a file `clips.json` next to `player.html` and use the address `player.html?list`. This needs neither `server.mjs` nor clipsie.app, so it also works on a host for plain files, such as GitHub Pages.

```json
{
  "clips": [
    { "id": "TheNameInTheClipLink", "seconds": 28, "title": "My best jump", "by": "a viewer" },
    { "id": "AnotherClip", "seconds": 15 }
  ]
}
```

`id` is the last part of the clip's link, `seconds` is its length. The clips play in the order of the file. For a mix, use `player.html?list&o=random`.

| File | What it is |
| --- | --- |
| `player.html`, `js/player.js` | What OBS loads |
| `index.html`, `js/setup.js`, `style.css` | The settings page |
| `js/core.js` | Order of the clips and the chat command |
| `server.mjs` | The small server |

## Known limits

- **A clip only shows "Start Watching"?** Twitch asks once before clips of games for adults, such as GTA or Call of Duty. Right-click the source in OBS, choose **Interact** and click **Start Watching**.
- **No sound?** Tick **Control audio via OBS** in the source. The clips then have their own slider in the audio mixer.
- **Nothing may cover the clip:** Twitch's player stops when something lies on top of it inside the page. Keep that in mind when you change the design.
- **Not from a double click:** Twitch's player needs a web address, so `player.html` doesn't play clips when you open it straight from a folder.
- **Without the server or `clips.json`:** clipsie.app doesn't answer browsers on other addresses, so the page finds no clips.
- **Number of lookups:** clipsie.app answers at most 60 new questions an hour for one connection.

## Made by Clipsie

[Clipsie](https://clipsie.app/s/ghc) watches your Twitch stream, finds the best moments and turns them into vertical clips with captions for TikTok and YouTube Shorts. The first clip is free, no card.

Problems or ideas: open an issue. Not affiliated with Twitch or OBS.
