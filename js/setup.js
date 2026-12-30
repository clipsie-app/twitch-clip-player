// The settings page: makes the address for OBS and shows it running.
import { CLIPS, channelOf } from './core.js';

const $ = (id) => document.getElementById(id);
const say = (text) => { $('message').textContent = text; };
const shoutouts = () => $('mode').value === 'so';

$('mode').addEventListener('change', () => {
  $('order-box').hidden = $('days-box').hidden = shoutouts();
  $('done').hidden = true;
  $('preview').src = 'about:blank';
  say('');
});

$('settings').addEventListener('submit', async (e) => {
  e.preventDefault();
  const channel = channelOf($('channel').value);
  if (!channel) { say('Type a Twitch channel name.'); return; }
  say('Looking for clips');
  const days = shoutouts() ? '0' : $('days').value;
  let got, status = 0;
  try { const r = await fetch(`${CLIPS}?channel=${channel}&days=${days}`); status = r.status; got = await r.json(); } catch (_) {}
  if (status === 404) { say(`No answer for ${channel}. Is the name right, and does server.mjs run?`); return; }
  if (status === 429) { say('Too many requests. Try again in a minute.'); return; }
  if (status !== 200 || !got) { say('Twitch isn’t answering. Try again in a minute.'); return; }
  if (!got.clips.length && !shoutouts()) { say('No clips in this time. Pick a longer one.'); return; }
  const loop = (order) => `player.html?c=${channel}&o=${order}&d=${days}`;
  $('url').value = new URL(shoutouts() ? `player.html?c=${channel}&m=so` : loop($('order').value), location.href).href;
  $('preview').hidden = !got.clips.length;
  $('preview').src = got.clips.length ? loop(shoutouts() ? 'top' : $('order').value) + '&preview' : 'about:blank';
  $('done').hidden = false;
  say(shoutouts() ? 'The source stays invisible until you or a mod types !so and a name.' : 'In OBS: width 1280, height 780');
});

$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('url').value); } catch (_) { $('url').select(); document.execCommand('copy'); }
  $('copy').textContent = 'Copied';
  setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
});
