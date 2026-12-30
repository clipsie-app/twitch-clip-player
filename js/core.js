// The thinking part, without a page.

// Where the clips come from. server.mjs answers this address on your computer. The answer looks like this:
// { channel, name, clips: [{ id, title, by, seconds, views, at }] }   (by = who clipped it, at = when)
export const CLIPS = 'api/clip-list';

/** "name", "@name" or "twitch.tv/name" -> "name", or '' */
export function channelOf(text) {
  const m = /^(?:(?:https?:\/\/)?(?:www\.|m\.)?twitch\.tv\/|@)?([a-z0-9_]{1,25})(?:[/?#].*)?$/i.exec(String(text).trim());
  return m ? m[1].toLowerCase() : '';
}

/** The order one round of clips plays in. A new shuffle never starts with the clip that just ran. */
export function order(clips, how, last, random = Math.random) {
  const list = [...clips];
  if (how === 'top') return list.sort((a, b) => b.views - a.views);
  if (how === 'new') return list.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  if (how === 'list') return list;
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  if (list.length > 1 && list[0].id === last) list.push(list.shift());
  return list;
}

/** One raw line of Twitch chat -> the name behind "!so", or ''. Only the streamer and mods can ask. */
export function shoutout(line) {
  const m = /^(?:@(\S+) )?:[^!\s]+!\S+ PRIVMSG #\S+ :(.*)$/.exec(line);
  if (!m) return '';
  const tags = `;${m[1] || ''};`;
  if (!tags.includes(';mod=1;') && !/;badges=[^;]*\b(broadcaster|moderator|lead_moderator)\//.test(tags)) return '';
  const so = /^!(?:so|shoutout)\s+(\S+)/i.exec(m[2].trim());
  return so ? channelOf(so[1]) : '';
}
